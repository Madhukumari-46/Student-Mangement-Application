import React, { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Form,
  InputGroup,
  ProgressBar,
  Stack,
} from "react-bootstrap";
import { MdCheck, MdClose, MdDelete, MdEdit } from "react-icons/md";
import { computeAttendanceStats } from "../../utils/attendance";

const SubjectAttendanceCard = ({
  record,
  onMark,
  onUpdateTarget,
  onEdit,
  onDelete,
}) => {
  const [target, setTarget] = useState(record.targetPercentage);

  useEffect(() => {
    setTarget(record.targetPercentage);
  }, [record.targetPercentage]);

  const stats = computeAttendanceStats(
    record.attendedClasses,
    record.totalClasses,
    target
  );
  const variant =
    stats.status === "on-track"
      ? "success"
      : stats.status === "no-classes"
      ? "secondary"
      : "danger";

  const handleSaveTarget = () => {
    const parsed = Math.min(100, Math.max(1, Number(target) || 75));
    setTarget(parsed);
    onUpdateTarget(record._id, parsed);
  };

  return (
    <Card className="h-100 shadow-sm border-secondary-subtle">
      <Card.Body className="d-flex flex-column justify-content-between gap-2">
        <div>
          <Stack direction="horizontal" className="justify-content-between mb-1">
            <Card.Title className="mb-0">{record.subject}</Card.Title>
            <Badge bg={variant} className="fs-6">
              {stats.percentage}%
            </Badge>
          </Stack>
          <small className="text-muted">
            Attended <strong>{record.attendedClasses}</strong> of{" "}
            <strong>{record.totalClasses}</strong> classes
          </small>

          <ProgressBar
            now={stats.percentage}
            variant={variant}
            className="my-2"
            style={{ height: "10px" }}
          />

          <div className="small p-2 rounded bg-body-tertiary border border-secondary-subtle mb-2">
            {stats.status === "no-classes" && (
              <span>No classes recorded yet.</span>
            )}
            {stats.status === "on-track" && (
              <span className="text-success fw-semibold">
                On track for {target}%! You can safely skip{" "}
                {stats.classesCanMiss}{" "}
                {stats.classesCanMiss === 1 ? "class" : "classes"}.
              </span>
            )}
            {stats.status === "below-target" && (
              <span className="text-warning fw-semibold">
                Attend the next {stats.classesNeeded}{" "}
                {stats.classesNeeded === 1 ? "class" : "classes"} in a row to
                reach {target}%.
              </span>
            )}
            {stats.status === "impossible" && (
              <span className="text-danger fw-semibold">
                100% is no longer reachable because classes were missed.
              </span>
            )}
          </div>

          <Form.Label className="small text-muted mb-1">
            Desired Target %
          </Form.Label>
          <InputGroup size="sm" className="mb-2">
            <Form.Control
              type="number"
              min={1}
              max={100}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <InputGroup.Text>%</InputGroup.Text>
            <Button variant="outline-info" onClick={handleSaveTarget}>
              Save
            </Button>
          </InputGroup>
        </div>

        <Stack direction="horizontal" gap={2} className="flex-wrap">
          <Button
            size="sm"
            variant="success"
            onClick={() => onMark(record.subject, "present")}
          >
            <MdCheck /> Present
          </Button>
          <Button
            size="sm"
            variant="outline-danger"
            onClick={() => onMark(record.subject, "absent")}
          >
            <MdClose /> Absent
          </Button>
          <Button
            size="sm"
            variant="outline-secondary"
            className="ms-auto"
            onClick={() => onEdit(record)}
            title="Edit counts"
          >
            <MdEdit />
          </Button>
          <Button
            size="sm"
            variant="outline-danger"
            onClick={() => onDelete(record._id)}
            title="Delete subject"
          >
            <MdDelete />
          </Button>
        </Stack>
      </Card.Body>
    </Card>
  );
};

export default SubjectAttendanceCard;
