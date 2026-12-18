export function calculateGenerations(members) {
  if (!members.length) {
    return [];
  }

  const memberMap = new Map();

  const connections = new Map();

  members.forEach((member) => {
    memberMap.set(member.id, member);
    connections.set(member.id, []);
  });

  function connect(firstId, secondId, difference) {
    if (
      !memberMap.has(firstId) ||
      !memberMap.has(secondId) ||
      firstId === secondId
    ) {
      return;
    }

    connections.get(firstId).push({
      id: secondId,
      difference,
    });

    connections.get(secondId).push({
      id: firstId,
      difference: -difference,
    });
  }

  // Build relationship connections
  members.forEach((member) => {
    if (member.fatherId) {
      connect(member.id, member.fatherId, -1);
    }

    if (member.motherId) {
      connect(member.id, member.motherId, -1);
    }

    (member.spouseIds || []).forEach((spouseId) => {
      connect(member.id, spouseId, 0);
    });
  });

  const rootMember =
    members.find((member) => member.isRoot) ||
    members[0];

  const generations = new Map();

  function traverse(startId) {
    const queue = [startId];

    generations.set(startId, 0);

    let index = 0;

    while (index < queue.length) {
      const currentId = queue[index];

      index += 1;

      const currentGeneration =
        generations.get(currentId);

      const relatives =
        connections.get(currentId) || [];

      relatives.forEach((relative) => {
        if (!generations.has(relative.id)) {
          generations.set(
            relative.id,
            currentGeneration + relative.difference
          );

          queue.push(relative.id);
        }
      });
    }
  }

  traverse(rootMember.id);

  // Include any disconnected records
  members.forEach((member) => {
    if (!generations.has(member.id)) {
      traverse(member.id);
    }
  });

  const minimumGeneration = Math.min(
    ...generations.values()
  );

  const groupedMembers = new Map();

  members.forEach((member) => {
    const generation =
      generations.get(member.id) -
      minimumGeneration +
      1;

    if (!groupedMembers.has(generation)) {
      groupedMembers.set(generation, []);
    }

    groupedMembers.get(generation).push(member);
  });

  return Array.from(groupedMembers.entries())
    .sort(([first], [second]) => first - second)
    .map(([generation, generationMembers]) => ({
      generation,

      members: generationMembers.sort((a, b) => {
        const firstDate =
          a.dateOfBirth || "9999-12-31";

        const secondDate =
          b.dateOfBirth || "9999-12-31";

        return (
          firstDate.localeCompare(secondDate) ||
          a.fullName.localeCompare(b.fullName)
        );
      }),
    }));
}