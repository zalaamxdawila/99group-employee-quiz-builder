const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Strips internal metadata fields before exporting canonical quiz JSON.
 */
export function buildCleanQuizJson(quiz) {
  return {
    quiz_title: quiz.quiz_title,
    topic: quiz.topic,
    target_role: quiz.target_role,
    difficulty: quiz.difficulty,
    questions: quiz.questions.map((q) => ({
      question: q.question,
      options: q.options,
      correct_index: q.correct_index,
      explanation: q.explanation,
      category_tag: q.category_tag,
    })),
  };
}

/**
 * Converts a quiz payload into clean, readable Markdown matching /samples/sample_quiz_output.md.
 */
export function quizToMarkdown(quiz) {
  const lines = [
    `# ${quiz.quiz_title}`,
    '',
    `- **Topic:** ${quiz.topic}`,
    `- **Target Role:** ${quiz.target_role}`,
    `- **Difficulty:** ${quiz.difficulty}`,
    `- **Total Questions:** ${quiz.questions.length}`,
    '',
    '---',
  ];

  quiz.questions.forEach((item, index) => {
    lines.push('');
    lines.push(`### Question ${index + 1} — \`${item.category_tag}\``);
    lines.push('');
    lines.push(item.question);
    lines.push('');

    item.options.forEach((optionText, optIndex) => {
      const letter = OPTION_LETTERS[optIndex] || String(optIndex + 1);
      if (optIndex === item.correct_index) {
        lines.push(`- **${letter}. ${optionText}** *(Correct)*`);
      } else {
        lines.push(`- ${letter}. ${optionText}`);
      }
    });

    lines.push('');
    lines.push(`> **Explanation:** ${item.explanation}`);
    lines.push('');
    lines.push('---');
  });

  return lines.join('\n').trimEnd() + '\n';
}

export function downloadQuizJson(quiz) {
  const cleanPayload = buildCleanQuizJson(quiz);
  const jsonString = JSON.stringify(cleanPayload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const slug = (quiz.quiz_title || '99group-quiz')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug || '99group-quiz'}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
