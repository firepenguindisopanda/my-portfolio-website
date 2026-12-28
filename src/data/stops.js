/**
 * The seven stops of the ride on the home page, west to east along the red
 * band, from City Gate in Port of Spain to Arima.
 *
 * Each middle stop is one piece of work told in two sentences, with the page
 * that tells it in full. Every figure in the copy is also in the project
 * data; stops.data.test.js fails if one drifts.
 *
 * `project` repeats the few fields a card needs from data/projects.js, so the
 * home page does not download all of it (46 kB); the same test compares them.
 * `live` labels the button to the project's `liveUrl`. If the project has none
 * just now, the button goes to its source code instead.
 *
 * Keep the text short. A stop has to fit a small phone with the picture still
 * showing above it (see layoutFor in components/ride/rideMath.js).
 */
export const stops = [
  { id: 'city-gate', place: 'City Gate', kind: 'start' },
  {
    id: 'port-of-spain',
    place: 'Port of Spain',
    title: 'What does a missed fraud cost?',
    text: 'I set the alert by what each mistake costs. Switch my model on and see.',
    project: {
      id: 'fraud-detection',
      title: 'Multi-Dataset Fraud Detection Pipeline',
      category: 'Data Science',
      liveUrl: null,
      githubUrl: 'https://github.com/firepenguindisopanda/fraud-analysis',
    },
    control: 'fraud',
  },
  {
    id: 'san-juan',
    place: 'San Juan',
    title: 'A machine that writes down how we talk',
    text: 'I tuned Whisper on BBC Caribbean broadcasts until it missed about one word in twenty-three.',
    project: {
      id: 'caribbean-asr-data-science',
      title: 'Caribbean Voices: Speech Recognition for Caribbean English',
      category: 'Data Science',
      liveUrl: 'https://huggingface.co/spaces/ai-robotix-nick/caribbean-asr',
      githubUrl: null,
    },
    live: 'Try your voice',
  },
  {
    id: 'curepe',
    place: 'Curepe',
    title: 'Eleven AI agents, replaced by one checked plan',
    text: 'My first spec writer had eleven agents, and they contradicted each other. The rebuild passes twice as many checks.',
    project: {
      id: 'idea-sprint',
      title: 'specs before code: A System-Design Learning Platform',
      category: 'Full Stack',
      liveUrl: 'https://idea-sprinter-web.vercel.app/',
      githubUrl: 'https://github.com/firepenguindisopanda/idea-sprinter',
    },
    live: 'Open the app',
  },
  {
    id: 'st-augustine',
    place: 'St. Augustine',
    title: '1,600 timetable PDFs, one planner',
    text: 'I turned UWI’s timetable PDFs into a planner students can search, and it shows how many PDFs confirm each class.',
    project: {
      id: 'timetable-builder',
      title: 'Timetable Builder: UWI Timetable PDFs Into a Warehouse Students Plan From',
      category: 'Full Stack',
      liveUrl: 'https://celcat-timetable-extraction.fastapicloud.dev/',
      githubUrl: 'https://github.com/firepenguindisopanda/timetable-builder',
    },
    live: 'Live planner',
  },
  {
    id: 'tunapuna',
    place: 'Tunapuna',
    title: 'Ask a textbook about its last chapter',
    text: 'Folio answers questions about the PDFs you upload, and gives every user a database of their own.',
    project: {
      id: 'folio',
      title: 'Folio: Chat With Your PDFs, One Vector Database Per User',
      category: 'Full Stack',
      liveUrl: null,
      githubUrl: 'https://github.com/firepenguindisopanda/folio',
    },
    live: 'Open Folio',
  },
  { id: 'arima', place: 'Arima', kind: 'end' },
];

export default stops;
