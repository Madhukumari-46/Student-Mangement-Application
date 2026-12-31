import React from "react";
import { Card, Col, Row } from "react-bootstrap";

const AttendanceSummary = ({ records }) => {
  const totalAttended = records.reduce((s, r) => s + r.attendedClasses, 0);
  const totalHeld = records.reduce((s, r) => s + r.totalClasses, 0);
  const overall =
    totalHeld > 0 ? ((totalAttended / totalHeld) * 100).toFixed(1) : "0.0";

  const stats = [
    { label: "Overall Attendance", value: `${overall}%` },
    { label: "Classes Attended", value: totalAttended },
    { label: "Total Classes Held", value: totalHeld },
  ];

  return (
    <Row className="g-3 mb-3">
      {stats.map((item) => (
        <Col sm={4} key={item.label}>
          <Card className="border-0 shadow-sm" style={{ borderRadius: "1rem", border: "1px solid #dceae8" }}>
            <Card.Body>
              <small className="text-muted fw-semibold">{item.label}</small>
              <h3 className="mb-0 fw-bold" style={{ color: "#0f6966" }}>{item.value}</h3>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default AttendanceSummary;
