// Apply the same boundary to release inputs, source packages and the site.
const privateDirectory = /(^|\/)(?:local|private|research|manuscripts?|papers?|theory|proofkit)(?:\/|$)/i;
const manuscript = /\.(?:lean|olean|tex|bib|ipynb|sage|pdf)$/i;
const publicDocs = new Set([
  'vendor/bergman-1.001/src/anick/doc/anick_part_doc.tex',
  'vendor/bergman-1.001/src/anick/doc/anick_part_doc.body.tex',
  'docs/benchmarks/fk6-0.6.4.pdf',
  'docs/benchmarks/fomkyr-0.6.6-native-browser.pdf',
]);

export function isPrivatePath(file) {
  return /kircracker/i.test(file) || privateDirectory.test(file)
    || (manuscript.test(file) && !publicDocs.has(file));
}

export function checkReleasePaths(paths) {
  const match = paths.find(isPrivatePath);
  if (match) throw Error('Private file in the release tree: ' + match);
}
