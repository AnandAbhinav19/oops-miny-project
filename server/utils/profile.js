function publicStudent(student) {
  const value = student.toObject ? student.toObject() : student;
  return {
    id: String(value._id),
    name: value.name,
    email: value.email,
    course: value.course || '',
    year: value.year || 1,
    bio: value.bio || '',
    skills: value.skills || [],
    lookingFor: value.lookingFor || '',
  };
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanSkills(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => cleanText(item, 32)).filter(Boolean))].slice(0, 12);
}

module.exports = { publicStudent, cleanText, cleanSkills };
