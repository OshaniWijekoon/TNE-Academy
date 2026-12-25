import { hashPassword } from "./password";
import type { AcademyData, GradeData, QuizQuestion, SectionId, UserAccount } from "./types";

export function createDefaultTeacherAccount(): UserAccount {
  const email =
    (process.env.TEACHER_EMAIL || "").trim().toLowerCase() || "teacher@tneacademy.com";
  const password = (process.env.TEACHER_PASSWORD || "").trim() || "teacher123";
  return {
    id: "user-teacher-default",
    role: "teacher",
    fullName: "TNE Academy Teacher",
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
}

function makeGradeQuestions(gradeId: number): QuizQuestion[] {
  const bank: Record<number, Omit<QuizQuestion, "id">[]> = {
    1: [
      {
        question: "Which letter comes right after 'C' in the alphabet?",
        options: ["B", "D", "E", "A"],
        correctIndex: 1,
        explanation: "The alphabet goes A, B, C, D, E.",
      },
      {
        question: "Which word starts with the /b/ sound?",
        options: ["Cat", "Sun", "Ball", "Pen"],
        correctIndex: 2,
        explanation: "'Ball' begins with the letter B, which makes the /b/ sound.",
      },
      {
        question: "Which letter is a vowel?",
        options: ["T", "M", "E", "R"],
        correctIndex: 2,
        explanation: "The five vowels are A, E, I, O, and U.",
      },
      {
        question: "Choose the word that rhymes with 'cat'.",
        options: ["Dog", "Hat", "Cup", "Bed"],
        correctIndex: 1,
        explanation: "'Cat' and 'hat' end with the same '-at' sound.",
      },
      {
        question: "How many syllables are in the word 'apple'?",
        options: ["1", "2", "3", "4"],
        correctIndex: 1,
        explanation: "'Ap-ple' has two claps (syllables).",
      },
    ],
    2: [
      {
        question: "Choose the complete sentence.",
        options: ["On the mat.", "The cat sat on the mat.", "Very fast dog.", "Under the blue."],
        correctIndex: 1,
        explanation: "A complete sentence has a subject ('The cat') and a verb ('sat').",
      },
      {
        question: "Which sentence starts with a capital letter and ends with a full stop?",
        options: ["she likes milk", "She likes milk.", "she likes milk.", "She likes milk"],
        correctIndex: 1,
        explanation: "Every statement begins with a capital letter and ends with a full stop.",
      },
      {
        question: "Fill in the blank: 'I ___ a red pencil.'",
        options: ["have", "has", "is", "are"],
        correctIndex: 0,
        explanation: "We always use 'have' with 'I'.",
      },
      {
        question: "Which word is the naming word (noun) in: 'The bird sings.'?",
        options: ["The", "bird", "sings", "None"],
        correctIndex: 1,
        explanation: "'Bird' names an animal, so it is a noun.",
      },
      {
        question: "Choose the correct question mark sentence.",
        options: ["Where is my bag.", "where is my bag?", "Where is my bag?", "Where is my bag!"],
        correctIndex: 2,
        explanation: "A question starts with a capital letter and ends with a question mark (?).",
      },
    ],
    3: [
      {
        question: "Choose the plural of 'box'.",
        options: ["boxs", "boxes", "boxies", "box"],
        correctIndex: 1,
        explanation: "Nouns ending in -x add '-es' to form the plural: boxes.",
      },
      {
        question: "Pick the adjective in: 'She wore a bright dress.'",
        options: ["She", "wore", "bright", "dress"],
        correctIndex: 2,
        explanation: "'Bright' describes the noun 'dress', so it is an adjective.",
      },
      {
        question: "Fill in the blank: 'He ___ to school every day.'",
        options: ["walk", "walks", "walking", "walked"],
        correctIndex: 1,
        explanation: "With 'he', 'she', or 'it' in the simple present, add '-s' to the verb.",
      },
      {
        question: "Choose the correct pronoun: '___ are my best friends.'",
        options: ["He", "She", "They", "It"],
        correctIndex: 2,
        explanation: "'They' is used for more than one person.",
      },
      {
        question: "What is the opposite of 'early'?",
        options: ["fast", "late", "short", "clean"],
        correctIndex: 1,
        explanation: "The antonym (opposite) of 'early' is 'late'.",
      },
    ],
    4: [
      {
        question: "Read: 'Maya checked her umbrella before stepping into the grey morning.' What is the weather like?",
        options: ["Sunny and dry", "Cloudy or rainy", "Snowing heavily", "Hot and dusty"],
        correctIndex: 1,
        explanation: "An umbrella and a 'grey morning' show that rain is likely.",
      },
      {
        question: "Choose the synonym (similar word) for 'happy'.",
        options: ["cheerful", "angry", "sleepy", "quiet"],
        correctIndex: 0,
        explanation: "'Cheerful' means the same as 'happy'.",
      },
      {
        question: "Fill in the blank: 'The children ___ a story yesterday.'",
        options: ["reads", "read", "reading", "are reading"],
        correctIndex: 1,
        explanation: "The past tense of 'read' is spelled 'read' (pronounced like 'red').",
      },
      {
        question: "Which punctuation shows a character is speaking in a story?",
        options: ["Question mark", "Quotation marks", "Comma only", "Apostrophe"],
        correctIndex: 1,
        explanation: "Quotation marks (\" \") enclose spoken words in dialogue.",
      },
      {
        question: "What is the main idea of a paragraph?",
        options: ["The last word", "The most important point", "The smallest detail", "The page number"],
        correctIndex: 1,
        explanation: "The main idea tells what the whole paragraph is mostly about.",
      },
    ],
    5: [
      {
        question: "Choose the correct preposition: 'The library opens ___ 8:30 AM.'",
        options: ["in", "on", "at", "by"],
        correctIndex: 2,
        explanation: "We use 'at' for exact clock times.",
      },
      {
        question: "Identify the correct conjunction: 'I stayed indoors ___ it was raining.'",
        options: ["but", "because", "or", "yet"],
        correctIndex: 1,
        explanation: "'Because' introduces the reason why you stayed indoors.",
      },
      {
        question: "Choose the correctly spelled word.",
        options: ["neccessary", "becuase", "tomorrow", "freind"],
        correctIndex: 2,
        explanation: "'Tomorrow' has one 'm' and two 'r's.",
      },
      {
        question: "Pick the sentence with the correct apostrophe.",
        options: ["The dogs bone is missing.", "The dog's bone is missing.", "The dogs's bone is missing.", "The dog is' bone missing."],
        correctIndex: 1,
        explanation: "Use 'dog's' to show that the bone belongs to one dog.",
      },
      {
        question: "Find the word that best completes: 'Nimali was ___ to win the spelling prize.'",
        options: ["determined", "accidental", "broken", "borrowed"],
        correctIndex: 0,
        explanation: "'Determined' means focused and strongly wanting to succeed.",
      },
    ],
    6: [
      {
        question: "Choose the correct article: 'She is ___ honest girl.'",
        options: ["a", "an", "the", "no article"],
        correctIndex: 1,
        explanation: "'Honest' begins with a silent 'h' and a vowel sound, so we use 'an'.",
      },
      {
        question: "Which sentence is in the Present Continuous tense?",
        options: ["She writes a letter.", "She is writing a letter.", "She wrote a letter.", "She will write a letter."],
        correctIndex: 1,
        explanation: "Present Continuous uses 'am/is/are + verb-ing'.",
      },
      {
        question: "Fill in the blank: 'They ___ football when it started to rain.'",
        options: ["play", "were playing", "plays", "are playing"],
        correctIndex: 1,
        explanation: "Use Past Continuous ('were playing') for an action in progress in the past.",
      },
      {
        question: "Choose the correct article: '___ sun rises in the east.'",
        options: ["A", "An", "The", "No article"],
        correctIndex: 2,
        explanation: "We use 'the' before unique things like the sun, moon, and sky.",
      },
      {
        question: "Pick the past participle of 'write'.",
        options: ["wrote", "writing", "written", "writes"],
        correctIndex: 2,
        explanation: "The three forms are write (base), wrote (past), and written (past participle).",
      },
    ],
    7: [
      {
        question: "Change to passive voice: 'The chef cooked the meal.'",
        options: ["The meal cooked the chef.", "The meal was cooked by the chef.", "The chef was cooked the meal.", "The meal is cooking by the chef."],
        correctIndex: 1,
        explanation: "Simple past passive uses 'was/were + past participle'.",
      },
      {
        question: "Identify the voice: 'The homework was completed by Kavindu.'",
        options: ["Active voice", "Passive voice", "Future voice", "Command"],
        correctIndex: 1,
        explanation: "The receiver of the action ('The homework') is the subject, so it is passive.",
      },
      {
        question: "Change to active voice: 'A new bridge is being built by the workers.'",
        options: ["The workers are building a new bridge.", "The workers built a new bridge.", "The bridge builds the workers.", "The workers have built a bridge."],
        correctIndex: 0,
        explanation: "Present continuous passive ('is being built') becomes 'are building' in active voice.",
      },
      {
        question: "Fill in the passive verb: 'English ___ spoken in many countries.'",
        options: ["is", "are", "were", "has"],
        correctIndex: 0,
        explanation: "'English' is singular, so we use 'is spoken'.",
      },
      {
        question: "Choose the passive form of: 'They will announce the winners tomorrow.'",
        options: ["The winners will announced tomorrow.", "The winners will be announced tomorrow.", "The winners are announced tomorrow.", "The winners were announced tomorrow."],
        correctIndex: 1,
        explanation: "Future passive uses 'will be + past participle'.",
      },
    ],
    8: [
      {
        question: "What is the main job of a topic sentence in an essay paragraph?",
        options: ["To end the essay", "To state the paragraph's main idea", "To list page numbers", "To ask the reader's name"],
        correctIndex: 1,
        explanation: "A topic sentence introduces the central point that the rest of the paragraph supports.",
      },
      {
        question: "Which transition word best shows contrast?",
        options: ["Furthermore", "However", "For example", "Firstly"],
        correctIndex: 1,
        explanation: "'However' introduces an opposite or contrasting idea.",
      },
      {
        question: "What are the three basic parts of a structured essay?",
        options: ["Title, index, appendix", "Introduction, body paragraphs, conclusion", "Greeting, story, phone number", "Heading, poem, summary"],
        correctIndex: 1,
        explanation: "Every clear essay has an introduction, supporting body paragraphs, and a conclusion.",
      },
      {
        question: "Which sentence uses formal essay tone?",
        options: ["Kids should totally read more books.", "Students benefit greatly from reading regularly.", "Reading is kinda cool, I guess.", "You gotta read tons of stuff."],
        correctIndex: 1,
        explanation: "Formal essays avoid slang like 'kinda' or 'gotta' and use precise vocabulary.",
      },
      {
        question: "What should a conclusion paragraph do?",
        options: ["Introduce a completely new topic", "Summarize main points and restate the thesis", "Copy the entire introduction", "Leave questions unanswered"],
        correctIndex: 1,
        explanation: "A strong conclusion reinforces the main argument and wraps up the essay smoothly.",
      },
    ],
    9: [
      {
        question: "Convert to reported speech: He said, \"I am tired.\"",
        options: ["He said that he is tired.", "He said that he was tired.", "He said that I was tired.", "He says he was tired."],
        correctIndex: 1,
        explanation: "When the reporting verb is past ('said'), 'am' shifts back to 'was' and 'I' becomes 'he'.",
      },
      {
        question: "Choose the correct conditional: 'If she studies hard, she ___ the exam.'",
        options: ["will pass", "would pass", "passed", "had passed"],
        correctIndex: 0,
        explanation: "First conditional pairs 'if + simple present' with 'will + base verb'.",
      },
      {
        question: "Pick the relative pronoun: 'The student ___ won the prize is my cousin.'",
        options: ["which", "who", "where", "whose"],
        correctIndex: 1,
        explanation: "Use 'who' to refer to people as the subject of the clause.",
      },
      {
        question: "Choose the correct question tag: 'They arrived on time, ___?'",
        options: ["don't they", "didn't they", "did they", "weren't they"],
        correctIndex: 1,
        explanation: "A positive past-simple statement takes the negative tag 'didn't they?'.",
      },
      {
        question: "Select the best phrase: 'Neither the teacher nor the students ___ late.'",
        options: ["was", "were", "is", "has been"],
        correctIndex: 1,
        explanation: "With 'neither...nor', the verb agrees with the closer subject ('students' -> 'were').",
      },
    ],
    10: [
      {
        question: "Choose the correct Second Conditional sentence.",
        options: ["If I have wings, I will fly.", "If I had wings, I would fly.", "If I had wings, I will fly.", "If I have wings, I would flew."],
        correctIndex: 1,
        explanation: "Second conditional expresses imaginary situations: 'if + past simple, would + base verb'.",
      },
      {
        question: "Select the correct modal: 'You ___ wear a seatbelt while driving; it is the law.'",
        options: ["might", "must", "could", "used to"],
        correctIndex: 1,
        explanation: "'Must' expresses strong obligation or a legal rule.",
      },
      {
        question: "Choose the best synthesis: 'She was exhausted. She finished the report.'",
        options: ["Because she was exhausted, she finished the report.", "Although she was exhausted, she finished the report.", "Unless she was exhausted, she finished the report.", "Since she was exhausted, she finished the report."],
        correctIndex: 1,
        explanation: "'Although' properly joins two contrasting ideas.",
      },
      {
        question: "Pick the right preposition: 'He is deeply interested ___ marine biology.'",
        options: ["on", "at", "in", "for"],
        correctIndex: 2,
        explanation: "The fixed collocation is 'interested in'.",
      },
      {
        question: "Which sentence uses the Present Perfect correctly?",
        options: ["I have seen that film yesterday.", "I have lived in Colombo since 2018.", "She have finished her essay.", "We has already eaten."],
        correctIndex: 1,
        explanation: "Present Perfect pairs with 'since' + starting point for ongoing situations.",
      },
    ],
    11: [
      {
        question: "Choose the Third Conditional: 'If they had left earlier, they ___ the train.'",
        options: ["would catch", "will catch", "would have caught", "caught"],
        correctIndex: 2,
        explanation: "Third conditional describes unreal past events: 'if + past perfect, would have + past participle'.",
      },
      {
        question: "Transform using 'too...to': 'The coffee is so hot that I cannot drink it.'",
        options: ["The coffee is too hot for me to drink.", "The coffee is too hot to drinking.", "The coffee is so too hot to drink.", "The coffee is very hot for drink."],
        correctIndex: 0,
        explanation: "'Too + adjective + for + object + to-infinitive' preserves the exact meaning.",
      },
      {
        question: "In O-Level formal letter writing, how should you sign off when beginning with 'Dear Sir/Madam,'?",
        options: ["Yours lovingly,", "Yours faithfully,", "Best wishes,", "See you soon,"],
        correctIndex: 1,
        explanation: "When the recipient's name is unknown ('Dear Sir/Madam'), close with 'Yours faithfully,'.",
      },
      {
        question: "Select the word closest in meaning to 'inevitable'.",
        options: ["avoidable", "unavoidable", "unusual", "optional"],
        correctIndex: 1,
        explanation: "'Inevitable' means certain to happen and impossible to avoid.",
      },
      {
        question: "Complete with the correct connector: '___ his lack of experience, he managed the project skillfully.'",
        options: ["Despite", "Although", "Because", "Unless"],
        correctIndex: 0,
        explanation: "'Despite' is followed by a noun phrase ('his lack of experience').",
      },
    ],
  };

  return (bank[gradeId] ?? bank[1]).map((item, idx) => ({
    id: `g${gradeId}-q${idx + 1}`,
    ...item,
  }));
}

interface GradeBlueprint {
  id: number;
  section: SectionId;
  shortTopic: string;
}

const GRADE_BLUEPRINTS: GradeBlueprint[] = [
  { id: 1, section: "primary", shortTopic: "Phonics & ABCs" },
  { id: 2, section: "primary", shortTopic: "Simple Sentences" },
  { id: 3, section: "primary", shortTopic: "Basic Grammar" },
  { id: 4, section: "primary", shortTopic: "Reading & Stories" },
  { id: 5, section: "primary", shortTopic: "Scholarship Prep" },
  { id: 6, section: "junior", shortTopic: "Tenses & Articles" },
  { id: 7, section: "junior", shortTopic: "Active & Passive" },
  { id: 8, section: "junior", shortTopic: "Essay Writing" },
  { id: 9, section: "junior", shortTopic: "Term Test Prep" },
  { id: 10, section: "olevel", shortTopic: "Core Syllabus, Grammar & Writing Guides" },
  { id: 11, section: "olevel", shortTopic: "Past Papers, Marking Schemes & Final Revision" },
];

export function createSeedData(): AcademyData {
  const now = new Date().toISOString();

  const grades: GradeData[] = GRADE_BLUEPRINTS.map(({ id, section, shortTopic }) => {
    const paddedId = String(id).padStart(2, "0");
    return {
      id,
      paddedId,
      name: `Grade ${id}`,
      section,
      shortTopic,
      description: `Everything you need for Grade ${id}: weekly notes, grammar tutes, homework & quizzes.`,
      driveFolderUrl: "",
      googleFormUrl: "",
      files: [
        {
          id: `g${id}-notes-01`,
          title: `Grade_${id}_Week_01_Notes.pdf`,
          folder: "notes",
          kind: "generated",
          url: `/api/worksheet/${id}?folder=notes`,
          fileName: `Grade_${id}_Week_01_Notes.pdf`,
          sizeLabel: "PDF · Auto",
          uploadedAt: now,
        },
        {
          id: `g${id}-grammar-01`,
          title: `Grade_${id}_Grammar_Guide.pdf`,
          folder: "grammar",
          kind: "generated",
          url: `/api/worksheet/${id}?folder=grammar`,
          fileName: `Grade_${id}_Grammar_Guide.pdf`,
          sizeLabel: "PDF · Auto",
          uploadedAt: now,
        },
        {
          id: `g${id}-papers-01`,
          title: `Grade_${id}_Sample_Paper.pdf`,
          folder: "past_papers",
          kind: "generated",
          url: `/api/worksheet/${id}?folder=past_papers`,
          fileName: `Grade_${id}_Sample_Paper.pdf`,
          sizeLabel: "PDF · Auto",
          uploadedAt: now,
        },
        {
          id: `g${id}-worksheet-01`,
          title: `Grade_${id}_Week_01_Worksheet.pdf`,
          folder: "notes",
          kind: "generated",
          url: `/api/worksheet/${id}`,
          fileName: `Grade_${id}_Week_01_Worksheet.pdf`,
          sizeLabel: "PDF · Ready",
          uploadedAt: now,
          isFeatured: true,
        },
      ],
      tasks: [
        {
          id: `g${id}-task-1`,
          title: "1. Grammar Worksheet",
          description: "Finish Exercises A & B before next class.",
        },
        {
          id: `g${id}-task-2`,
          title: "2. Online Self-Check Quiz",
          description: "Complete the 5-question self-check quiz below.",
        },
      ],
      quizQuestions: makeGradeQuestions(id),
    };
  });

  return {
    notices: [
      {
        id: "notice-1",
        title: "This Week's Notes Are Live",
        description: "Open your grade folder to download the latest PDFs.",
        createdAt: now,
      },
      {
        id: "notice-2",
        title: "Saturday O-Level Revision",
        description: "Grades 10 & 11 past paper class at 8:30 AM.",
        createdAt: now,
      },
    ],
    grades,
    timetable: [
      {
        id: "tt-1",
        day: "Monday",
        classGroup: "Grades 1 – 3 (Primary)",
        time: "3:30 PM – 5:00 PM",
        section: "primary",
        highlighted: false,
      },
      {
        id: "tt-2",
        day: "Tuesday",
        classGroup: "Grades 4 – 5 (Primary)",
        time: "3:30 PM – 5:00 PM",
        section: "primary",
        highlighted: false,
      },
      {
        id: "tt-3",
        day: "Wednesday",
        classGroup: "Grades 6 – 7 (Junior)",
        time: "3:30 PM – 5:30 PM",
        section: "junior",
        highlighted: false,
      },
      {
        id: "tt-4",
        day: "Thursday",
        classGroup: "Grades 8 – 9 (Junior)",
        time: "3:30 PM – 5:30 PM",
        section: "junior",
        highlighted: false,
      },
      {
        id: "tt-5",
        day: "Saturday",
        classGroup: "Grades 10 – 11 (O-Level)",
        time: "8:30 AM – 11:30 AM",
        section: "olevel",
        highlighted: true,
      },
    ],
    contact: {
      whatsappDisplay: "+94 XX XXX XXXX",
      whatsappDigits: "",
      email: "tnenglish@example.com",
      mode: "Online (Zoom) & Physical Classes",
    },
    quizSubmissions: [],
    users: [createDefaultTeacherAccount()],
    teacherPin: (process.env.TEACHER_PIN || "").trim() || "1234",
  };
}
