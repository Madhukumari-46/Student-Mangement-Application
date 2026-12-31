import React, { useEffect, useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";

const getToday = () => new Date().toISOString().slice(0, 10);

const EMPTY_FORM = {
  subject: "",
  topic: "",
  teacherName: "",
  room: "",
  date: getToday(),
  startTime: "10:00",
  endTime: "11:00",
  notifyBeforeMinutes: 10,
  notes: "",
};

const LectureFormModal = ({
  show,
  onHide,
  onSubmit,
  initialLecture,
  defaultTeacherName,
}) => {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialLecture) {
      setForm({
        subject: initialLecture.subject || "",
        topic: initialLecture.topic || "",
        teacherName: initialLecture.teacherName || defaultTeacherName || "",
        room: initialLecture.room || "",
        date: initialLecture.date || getToday(),
        startTime: initialLecture.startTime || "10:00",
        endTime: initialLecture.endTime || "11:00",
        notifyBeforeMinutes: initialLecture.notifyBeforeMinutes || 10,
        notes: initialLecture.notes || "",
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        date: getToday(),
        teacherName: defaultTeacherName || "",
      });
    }
  }, [initialLecture, defaultTeacherName, show]);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {initialLecture ? "Edit Lecture" : "Schedule New Lecture"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-2">
            <Col md={6}>
              <Form.Label>Subject *</Form.Label>
              <Form.Control
                required
                placeholder="e.g. Data Structures"
                value={form.subject}
                onChange={handleChange("subject")}
              />
            </Col>
            <Col md={6}>
              <Form.Label>Topic</Form.Label>
              <Form.Control
                placeholder="e.g. Binary Trees"
                value={form.topic}
                onChange={handleChange("topic")}
              />
            </Col>
            <Col md={6}>
              <Form.Label>Teacher / Professor *</Form.Label>
              <Form.Control
                required
                value={form.teacherName}
                onChange={handleChange("teacherName")}
              />
            </Col>
            <Col md={6}>
              <Form.Label>Room / Link</Form.Label>
              <Form.Control
                placeholder="e.g. Lab 204"
                value={form.room}
                onChange={handleChange("room")}
              />
            </Col>
            <Col md={4}>
              <Form.Label>Date *</Form.Label>
              <Form.Control
                type="date"
                required
                value={form.date}
                onChange={handleChange("date")}
              />
            </Col>
            <Col md={4}>
              <Form.Label>Start Time *</Form.Label>
              <Form.Control
                type="time"
                required
                value={form.startTime}
                onChange={handleChange("startTime")}
              />
            </Col>
            <Col md={4}>
              <Form.Label>End Time *</Form.Label>
              <Form.Control
                type="time"
                required
                value={form.endTime}
                onChange={handleChange("endTime")}
              />
            </Col>
            <Col md={12}>
              <Form.Label>Notify Students Before (minutes)</Form.Label>
              <Form.Control
                type="number"
                min={1}
                max={120}
                value={form.notifyBeforeMinutes}
                onChange={handleChange("notifyBeforeMinutes")}
              />
            </Col>
            <Col md={12}>
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Bring assignment / laptop..."
                value={form.notes}
                onChange={handleChange("notes")}
              />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            {initialLecture ? "Save Changes" : "Add Lecture"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default LectureFormModal;
