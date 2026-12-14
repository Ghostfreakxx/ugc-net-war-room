import NotesBoard, { type NoteSection } from "../notes-board";
import { paper1New } from "../notes-updates";

const sections: NoteSection[] = [
  {
    title: "Teaching Aptitude",
    items: [
            "Teaching means planned interaction between teacher and learner.",
            "Learner-centred teaching is more important than teacher-centred teaching.",
            "Good teaching includes planning, communication, interaction, evaluation, and feedback.",
            "Formative evaluation is done during learning. Summative evaluation is done at the end.",
            "Remedial teaching is used after identifying learning weakness."
    ],
  },
  {
    title: "Research Aptitude",
    items: [
            "Research means systematic search for knowledge.",
            "Basic research develops theory. Applied research solves practical problems.",
            "Qualitative research studies meaning and depth. Quantitative research studies numbers and measurement.",
            "Hypothesis is a tentative statement tested by research.",
            "Review of literature helps identify research gaps."
    ],
  },
  {
    title: "Communication",
    items: [
            "Communication means transmission of meaning from sender to receiver.",
            "Elements: sender, message, medium, receiver, feedback, noise.",
            "Verbal communication uses words. Non-verbal communication uses gestures, signs, posture, and facial expression.",
            "Effective communication requires clarity, feedback, listening, and proper medium.",
            "Noise is any barrier that disturbs communication."
    ],
  },
  {
    title: "Higher Education Chronology War Room",
    items: [
    "1813 → Charter Act",
    "1835 → Macaulay's Minute",
    "1854 → Wood's Dispatch",
    "1857 → Universities of Calcutta, Bombay and Madras",
    "1882 → Hunter Commission",
    "1902 → Universities Commission",
    "1904 → Indian Universities Act",
    "1917 → Sadler Commission",
    "1929 → Hartog Committee",
    "1948 → Radhakrishnan Commission",
    "1952-53 → Mudaliar Commission",
    "1953 → UGC Established",
    "1956 → UGC Act",
    "1961 → NCERT",
    "1964-66 → Kothari Commission",
    "1968 → National Education Policy",
    "1976 → Education moved to Concurrent List",
    "1986 → National Policy on Education",
    "2020 → National Education Policy 2020"
    ],
  },
  {
    title: "ICT",
    items: [
            "ICT means Information and Communication Technology.",
            "Internet, email, digital library, online class, LMS, and smart classroom are ICT tools.",
            "URL means Uniform Resource Locator.",
            "HTTP means Hyper Text Transfer Protocol.",
            "Cyber security means protecting digital systems, data, and users from attacks."
    ],
  },
  {
    title: "Constitutional Bodies Quick Revision",
    items: [
    "UPSC → Constitutional Body",
    "State Public Service Commission → Constitutional Body",
    "Election Commission → Constitutional Body",
    "Finance Commission → Constitutional Body",
    "Attorney General of India → Constitutional Body",
    "Advocate General of State → Constitutional Body",
    "CAG → Constitutional Body",
    "NITI Aayog → Non-Constitutional Body",
    "CBI → Non-Constitutional Body",
    "NHRC → Statutory Body"
    ],
  },
  {
    title: "Higher Education",
    items: [
            "UGC regulates and maintains standards of higher education in India.",
            "NAAC assesses and accredits higher education institutions.",
            "NIRF ranks institutions in India.",
            "NEP 2020 promotes multidisciplinary education, flexibility, skill, and research.",
            "MOOCs are online courses available for large numbers of learners."
    ],
  },
  {
    title: "People and Environment",
    items: [
            "Sustainable development means meeting present needs without harming future generations.",
            "Greenhouse gases include carbon dioxide, methane, nitrous oxide, and water vapour.",
            "Global warming means rise in average earth temperature.",
            "Biodiversity means variety of living organisms.",
            "Environmental protection is linked with climate justice and intergenerational equity."
    ],
  },
  {
    title: "Logical Reasoning",
    items: [
            "Deductive reasoning moves from general to particular.",
            "Inductive reasoning moves from particular to general.",
            "An argument has premises and conclusion.",
            "A valid argument means conclusion logically follows from premises.",
            "Fallacy means error in reasoning."
    ],
  },
  {
    title: "Data Interpretation",
    items: [
            "Read the title of the table or graph first.",
            "Check units carefully before calculation.",
            "For percentage increase: difference divided by original value × 100.",
            "For average: total divided by number of items.",
            "Do not rush. Most DI mistakes come from wrong reading, not difficult maths."
    ],
  },
  {
    title: "Mathematical Reasoning",
    items: [
            "Percentage means value per hundred.",
            "Ratio compares two quantities.",
            "Profit = Selling Price minus Cost Price.",
            "Loss = Cost Price minus Selling Price.",
            "Simple Interest = Principal × Rate × Time divided by 100."
    ],
  },
  {
    title: "Paper 1 Exam Strategy",
    items: [
            "Do not leave easy theory questions.",
            "Attempt reasoning and DI carefully, not emotionally.",
            "Skip difficult maths first and return later.",
            "Use elimination method when confused.",
            "Since there is no negative marking, attempt all questions."
    ],
  },
];

export default function Paper1Page() {
  return (
    <NotesBoard
      title="Paper 1 Notes"
      subtitle="Teaching, research, communication, ICT, environment, higher education and reasoning. 2024–26 updates are marked NEW, at the top."
      sections={[...paper1New, ...sections]}
    />
  );
}
