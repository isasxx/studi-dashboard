const BASE_URL =
  process.env.TIMETABLE_BASE_URL ||
  'https://moodle.hwr-berlin.de/fb2-stundenplan/download.php?doctype=.ics&url=./fb2-stundenplaene';

const SEMESTERS = [1, 2, 3, 4, 5, 6];
const GROUPS = ['a', 'b'];

module.exports = SEMESTERS.flatMap(semester =>
  GROUPS.map(group => ({
    id: `informatik-${semester}-${group}`,
    program: 'Informatik',
    semester,
    group: group.toUpperCase(),
    label: `Informatik · ${semester}. Semester · Kurs ${group.toUpperCase()}`,
    url: `${BASE_URL}/informatik/semester${semester}/kurs${group}`
  }))
);
