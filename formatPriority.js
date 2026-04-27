export function getPriorityLabel(priority) {
  const priorities = {
    5: "Très urgent",
    4: "Urgent",
    3: "Normal",
    2: "Faible",
    1: "Très faible",
  };

  return priorities[Number(priority)] || "-";
}