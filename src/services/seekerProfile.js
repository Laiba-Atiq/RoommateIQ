// Room-seeker profile (category, verification, quiz answers), kept in memory
// until the backend exists. Set when the seeker finishes SeekerSetup.
// { category, place, idPhoto, verification: 'pending'|'cnic'|'none', answers: {sleep: 'early', ...} }
let profile = null;

export const getSeekerProfile = () => profile;
export const saveSeekerProfile = (p) => {
  profile = p;
};
export const clearSeekerProfile = () => {
  profile = null;
};
