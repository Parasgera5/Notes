// A small, growable synonym map for common subject abbreviations.
// Add to this list as your platform's subject catalogue grows —
// it's plain data, no code changes needed elsewhere.
const SYNONYM_GROUPS = [
  ["dsa", "data structures and algorithms", "data structures", "algorithms"],
  ["dbms", "database management system", "databases", "database"],
  ["os", "operating systems", "operating system"],
  ["oop", "oops", "object oriented programming"],
  ["cn", "computer networks", "networking"],
  ["toc", "theory of computation", "automata theory"],
  ["ai", "artificial intelligence"],
  ["ml", "machine learning"],
  ["se", "software engineering"],
  ["coa", "computer organization and architecture", "computer architecture"],
  ["daa", "design and analysis of algorithms"],
  ["dld", "digital logic design", "digital electronics"],
  ["ds", "data structures"],
  ["cd", "compiler design", "compilers"],
  ["cg", "computer graphics"],
  ["ir", "information retrieval"],
  ["se", "software engineering"],
];

const normalize = (s) => s.toLowerCase().trim();

/**
 * Given a raw search term (e.g. "DSA" or "data structures"), returns an
 * array of all terms that should be treated as equivalent, including the
 * original. Used to widen a search so abbreviations and full names match
 * the same materials.
 */
function expandTerm(term) {
  const norm = normalize(term);
  const matches = new Set([norm]);

  for (const group of SYNONYM_GROUPS) {
    if (group.some((g) => g === norm)) {
      group.forEach((g) => matches.add(g));
    }
  }

  return Array.from(matches);
}

module.exports = { expandTerm };
