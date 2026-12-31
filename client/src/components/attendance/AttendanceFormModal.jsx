import React, { useEffect, useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";

const EMPTY = {
  subject: "",
  attendedClasses: 0,
  totalClasses: 0,
  targetPercentage: 75,
};

const AttendanceFormModal = ({ show, onHide, onSubmit, initialRecord }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (initialRecord) {
      setForm({
        subject: initialRecord.subject || "",
        attendedClasses: initialRecord.attendedClasses ?? 0,
        totalClasses: initialRecord.totalClasses ?? 0,
        targetPercentage: initialRecord.targetPercentage ?? 75,
      });
    } else {
      setForm(EMPTY);
    }
  }, [initialRecord, show]);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      subject: form.subject.trim(),
      attendedClasses: Number(form.attendedClasses),
      totalClasses: Number(form.totalClasses),
      targetPercentage: Number(form.targetPercentage),
    });
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {initialRecord ? "Edit Subject Attendance" : "Add Subject"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-2">
            <Col md={12}>
              <Form.Label>Subject Name *</Form.Label>
              <Form.Control
                required
                placeholder="e.g. Operating Systems"
                value={form.subject}
                disabled={Boolean(initialRecord)}
                onChange={handleChange("subject")}
              />
            </Col>
            <Col md={6}>
              <Form.Label>Classes Attended</Form.Label>
              <Form.Control
                type="number"
                min={0}
                required
                value={form.attendedClasses}
                onChange={handleChange("attendedClasses")}
              />
            </Col>
            <Col md={6}>
              <Form.Label>Total Classes Held</Form.Label>
              <Form.Control
                type="number"
                min={0}
                required
                value={form.totalClasses}
                onChange={handleChange("totalClasses")}
              />
            </Col>
            <Col md={12}>
              <Form.Label>Desired Attendance Target (%)</Form.Label>
              <Form.Control
                type="number"
                min={1}
                max={100}
                required
                value={form.targetPercentage}
                onChange={handleChange("targetPercentage")}
              />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Save
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AttendanceFormModal;
