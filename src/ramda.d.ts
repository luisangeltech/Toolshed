// The installed Ramda version (0.27) ships no type declarations and
// @types/ramda is not part of this project's dependency budget (the
// handful of Ramda calls we still make are simple curry/pipe/map/join
// compositions — see ROADMAP.md §2 for why Ramda usage was audited down
// to "genuine curry/pipe value only"). This ambient declaration treats
// the module as implicitly-typed rather than hand-maintaining a partial
// type surface for an API we use in only two files (object/, fp/).
declare module 'ramda';
