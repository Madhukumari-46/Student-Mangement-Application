import React from "react";
import { Badge, Button, Card, Stack } from "react-bootstrap";
import { MdCalendarToday, MdDelete, MdEdit, MdLocationOn, MdSchedule } from "react-icons/md";

const getTimeBadge = (lecture) => {
  const start = new Date(`${lecture.date}T${lecture.startTime}:00`).getTime();
  const end = new Date(`${lecture.date}T${lecture.endTime}:00`).getTime();
  const now = Date.now();
  if (now >= start && now <= end) return { label: "LIVE NOW", variant: "success" };
  if (now > end) return { label: "ENDED", variant: "secondary" };
  const diffMin = Math.ceil((start - now) / 60000);
  if (diffMin <= 60) return { label: `In ${diffMin} min`, variant: "warning" };
  if (diffMin <= 1440) return { label: `In ${Math.ceil(diffMin / 60)} hr`, variant: "info" };
  return { label: "UPCOMING", variant: "primary" };
};

const LectureCard = ({ lecture, isTeacher, currentUserId, onEdit, onDelete }) => {
  const status = getTimeBadge(lecture);
  const canManage = isTeacher && lecture.createdBy === currentUserId;

  return (
    <Card className="h-100 shadow-sm border-secondary-subtle">
      <Card.Body className="d-flex flex-column justify-content-between gap-2">
        <div>
          <Stack direction="horizontal" className="justify-content-between mb-2">
            <Badge bg={status.variant}>{status.label}</Badge>
            <small className="text-muted">Alert: {lecture.notifyBeforeMinutes}m before</small>
          </Stack>
          <Card.Title className="mb-1">{lecture.subject}</Card.Title>
          {lecture.topic && (
            <Card.Subtitle className="mb-2 text-muted small">
              {lecture.topic}
            </Card.Subtitle>
          )}
          <div className="small text-body-secondary mb-1">
            <strong>Prof:</strong> {lecture.teacherName}
          </div>
          <Stack gap={1} className="small mt-2">
            <div className="d-flex align-items-center gap-2">
              <MdCalendarToday /> <span>{lecture.date}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <MdSchedule /> <span>{lecture.startTime} – {lecture.endTime}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <MdLocationOn /> <span>Room: {lecture.room || "TBA"}</span>
            </div>
          </Stack>
          {lecture.notes && (
            <Card.Text className="small text-muted mt-2 mb-0">
              {lecture.notes}
            </Card.Text>
          )}
        </div>

        {canManage && (
          <Stack direction="horizontal" className="justify-content-end gap-2 mt-2">
            <Button size="sm" variant="outline-warning" onClick={() => onEdit(lecture)}>
              <MdEdit /> Edit
            </Button>
            <Button size="sm" variant="outline-danger" onClick={() => onDelete(lecture._id)}>
              <MdDelete /> Delete
            </Button>
          </Stack>
        )}
      </Card.Body>
    </Card>
  );
};

export default LectureCard;
