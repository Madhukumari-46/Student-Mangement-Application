import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Col, Container, Row, Stack } from "react-bootstrap";
import toast from "react-hot-toast";
import { MdAdd, MdNotificationsActive } from "react-icons/md";
import { Navigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";
import LectureCard from "./LectureCard";
import LectureFormModal from "./LectureFormModal";

const LecturesPage = ({
  isAuthenticated,
  user,
  notificationControls,
}) => {
  const [lectures, setLectures] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingLecture, setEditingLecture] = useState(null);
  const isTeacher = user?.role === "teacher";
  const { permission, enableNotifications, sendTestNotification } =
    notificationControls;

  const fetchLectures = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/v1/lecture/all`, {
        withCredentials: true,
      });
      setLectures(data.lectures || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load lectures");
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchLectures();
  }, [isAuthenticated, fetchLectures]);

  const handleSave = async (form) => {
    try {
      if (editingLecture) {
        const { data } = await axios.put(
          `${API_BASE_URL}/api/v1/lecture/update/${editingLecture._id}`,
          form,
          { withCredentials: true }
        );
        toast.success(data.message);
      } else {
        const { data } = await axios.post(
          `${API_BASE_URL}/api/v1/lecture/post`,
          form,
          { withCredentials: true }
        );
        toast.success(data.message);
      }
      setShowModal(false);
      setEditingLecture(null);
      fetchLectures();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save lecture");
    }
  };

  const handleDelete = async (id) => {
    try {
      const { data } = await axios.delete(
        `${API_BASE_URL}/api/v1/lecture/delete/${id}`,
        { withCredentials: true }
      );
      toast.success(data.message);
      setLectures((prev) => prev.filter((lec) => lec._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete lecture");
    }
  };

  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <Container className="my-4">
      <Stack
        direction="horizontal"
        className="justify-content-between flex-wrap gap-2 mb-3"
      >
        <div>
          <h2 className="mb-0">Lecture Timings</h2>
          <small className="text-muted">
            {isTeacher
              ? "Schedule lectures and notify students automatically."
              : "Live class schedule with real push notifications."}
          </small>
        </div>
        <Stack direction="horizontal" gap={2}>
          <Button variant="outline-info" onClick={sendTestNotification}>
            <MdNotificationsActive /> Test Alert
          </Button>
          {isTeacher && (
            <Button
              variant="primary"
              onClick={() => {
                setEditingLecture(null);
                setShowModal(true);
              }}
            >
              <MdAdd /> Add Lecture
            </Button>
          )}
        </Stack>
      </Stack>

      {permission !== "granted" && (
        <Alert
          variant="warning"
          className="d-flex justify-content-between align-items-center flex-wrap gap-2"
        >
          <span>
            Enable OS notifications to receive WhatsApp-style alerts when
            lectures are added or about to start.
          </span>
          <Button size="sm" variant="warning" onClick={enableNotifications}>
            Enable Notifications
          </Button>
        </Alert>
      )}

      {lectures.length === 0 ? (
        <div className="text-center text-muted py-5">
          <h5>No lectures scheduled yet.</h5>
        </div>
      ) : (
        <Row className="g-3">
          {lectures.map((lecture) => (
            <Col key={lecture._id} lg={4} md={6}>
              <LectureCard
                lecture={lecture}
                isTeacher={isTeacher}
                currentUserId={user?._id}
                onEdit={(lec) => {
                  setEditingLecture(lec);
                  setShowModal(true);
                }}
                onDelete={handleDelete}
              />
            </Col>
          ))}
        </Row>
      )}

      <LectureFormModal
        show={showModal}
        onHide={() => {
          setShowModal(false);
          setEditingLecture(null);
        }}
        onSubmit={handleSave}
        initialLecture={editingLecture}
        defaultTeacherName={user?.name}
      />
    </Container>
  );
};

export default LecturesPage;
