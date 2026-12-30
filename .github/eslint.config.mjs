// The scripts of every journal may only use names that exist: a name that was removed but is
// still used stops the whole article page, and a syntax check does not notice it.
import globals from 'globals';

const shared = { psgReveal: 'readonly', psgSpeedEnd: 'readonly', psgPath: 'readonly' }; // set by an earlier script of the page
const rules = { 'no-undef': 'error', 'no-const-assign': 'error' };

export default [
    { files: ['**/*.js'], languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...globals.jquery, ...shared } }, rules },
    { files: ['**/*.mjs'], languageOptions: { sourceType: 'module', globals: globals.browser }, rules },
];
