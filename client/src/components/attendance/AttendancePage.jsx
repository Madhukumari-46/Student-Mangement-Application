import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import { Button, Col, Container, Form, Row, Stack } from "react-bootstrap";
import toast from "react-hot-toast";
import { MdAdd } from "react-icons/md";
import { Navigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";
import AttendanceFormModal from "./AttendanceFormModal";
import AttendanceSummary from "./AttendanceSummary";
import SubjectAttendanceCard from "./SubjectAttendanceCard";

const AttendancePage = ({ isAuthenticated, user }) => {
  const isTeacher = user?.role === "teacher";
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [records, setRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const fetchStudents = useCallback(async () => {
    if (!isTeacher) return;
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/v1/user/students`, {
        withCredentials: true,
      });
      const list = data.students || [];
      setStudents(list);
      if (list.length > 0 && !selectedStudentId) setSelectedStudentId(list[0]._id);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load students");
    }
  }, [isTeacher, selectedStudentId]);

  const fetchAttendance = useCallback(async () => {
    if (isTeacher && !selectedStudentId) return setRecords([]);
    try {
      const url = isTeacher
        ? `${API_BASE_URL}/api/v1/attendance/student/${selectedStudentId}`
        : `${API_BASE_URL}/api/v1/attendance/me`;
      const { data } = await axios.get(url, { withCredentials: true });
      setRecords(data.attendance || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load attendance");
    }
  }, [isTeacher, selectedStudentId]);

  useEffect(() => {
    if (isAuthenticated && isTeacher) fetchStudents();
  }, [isAuthenticated, isTeacher, fetchStudents]);

  useEffect(() => {
    if (isAuthenticated) fetchAttendance();
  }, [isAuthenticated, fetchAttendance]);

  const runAction = async (request, onDone) => {
    try {
      const { data } = await request();
      toast.success(data.message);
      if (onDone) onDone(data);
      else fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    }
  };

  const withStudent = (body) =>
    isTeacher ? { ...body, studentId: selectedStudentId } : body;

  const handleSave = (payload) =>
    runAction(
      () => axios.post(`${API_BASE_URL}/api/v1/attendance/upsert`, withStudent(payload), { withCredentials: true }),
      () => { setShowModal(false); setEditingRecord(null); fetchAttendance(); }
    );

  const handleMark = (subject, status) =>
    runAction(() => axios.post(`${API_BASE_URL}/api/v1/attendance/mark`, withStudent({ subject, status }), { withCredentials: true }));

  const handleUpdateTarget = (id, targetPercentage) =>
    runAction(() => axios.put(`${API_BASE_URL}/api/v1/attendance/target/${id}`, { targetPercentage }, { withCredentials: true }));

  const handleDelete = (id) =>
    runAction(
      () => axios.delete(`${API_BASE_URL}/api/v1/attendance/delete/${id}`, { withCredentials: true }),
      () => setRecords((prev) => prev.filter((item) => item._id !== id))
    );

  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <Container className="my-4">
      <Stack direction="horizontal" className="justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h2 className="mb-0">Attendance Tracker</h2>
          <small className="text-muted">
            Track attended classes and calculate how many more you need per subject.
          </small>
        </div>
        <Button
          variant="primary"
          disabled={isTeacher && !selectedStudentId}
          onClick={() => { setEditingRecord(null); setShowModal(true); }}
        >
          <MdAdd /> Add Subject
        </Button>
      </Stack>

      {isTeacher && (
        <Form.Group className="mb-3" style={{ maxWidth: "360px" }}>
          <Form.Label className="small text-muted">Select Student</Form.Label>
          <Form.Select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)}>
            {students.length === 0 && <option value="">No students found</option>}
            {students.map((st) => (
              <option key={st._id} value={st._id}>{st.name} ({st.email})</option>
            ))}
          </Form.Select>
        </Form.Group>
      )}

      <AttendanceSummary records={records} />

      {records.length === 0 ? (
        <div className="text-center text-muted py-5">
          <h5>No subjects tracked yet. Click &ldquo;Add Subject&rdquo; to begin.</h5>
        </div>
      ) : (
        <Row className="g-3">
          {records.map((record) => (
            <Col key={record._id} lg={4} md={6}>
              <SubjectAttendanceCard
                record={record}
                onMark={handleMark}
                onUpdateTarget={handleUpdateTarget}
                onEdit={(rec) => { setEditingRecord(rec); setShowModal(true); }}
                onDelete={handleDelete}
              />
            </Col>
          ))}
        </Row>
      )}

      <AttendanceFormModal
        show={showModal}
        onHide={() => { setShowModal(false); setEditingRecord(null); }}
        onSubmit={handleSave}
        initialRecord={editingRecord}
      />
    </Container>
  );
};

export default AttendancePage;
