export const computeAttendanceStats = ({
  attendedClasses = 0,
  totalClasses = 0,
  targetPercentage = 75,
}) => {
  const attended = Math.max(0, Number(attendedClasses) || 0);
  const total = Math.max(0, Number(totalClasses) || 0);
  const target = Math.min(100, Math.max(1, Number(targetPercentage) || 75));

  if (total === 0) {
    return {
      percentage: 0,
      classesNeeded: 0,
      classesCanMiss: 0,
      status: "no-classes",
    };
  }

  const ratio = target / 100;
  const currentPercentage = Number(((attended / total) * 100).toFixed(2));

  if (attended / total >= ratio) {
    const classesCanMiss = Math.floor((attended - ratio * total) / ratio);
    return {
      percentage: currentPercentage,
      classesNeeded: 0,
      classesCanMiss: Math.max(0, classesCanMiss),
      status: "on-track",
    };
  }

  if (target === 100) {
    return {
      percentage: currentPercentage,
      classesNeeded: null,
      classesCanMiss: 0,
      status: "impossible",
    };
  }

  const rawNeeded = (ratio * total - attended) / (1 - ratio);
  const classesNeeded = Math.max(0, Math.ceil(rawNeeded - 1e-9));

  return {
    percentage: currentPercentage,
    classesNeeded,
    classesCanMiss: 0,
    status: "below-target",
  };
};

export const formatAttendanceRecord = (record) => {
  const plain = record.toObject ? record.toObject() : record;
  return {
    ...plain,
    stats: computeAttendanceStats(plain),
  };
};
