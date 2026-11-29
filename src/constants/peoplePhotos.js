// Profile photos for the sample people, looked up by name (both sides).
// Made from four real photos: each person has their own crop, direction, tone
// and backdrop (assets/images/people). Anyone not listed shows initials.
// 'Laiba Atiq' (sample tenant and reviewer, also the demo login's name) uses the photo Fatima had.
const P = {
  ayesha: require('../../assets/images/people/ayesha.jpg'),
  fatima: require('../../assets/images/people/fatima.jpg'),
  zainab: require('../../assets/images/people/zainab.jpg'),
  nadia: require('../../assets/images/people/nadia_h.jpg'),
  sara: require('../../assets/images/people/sara.jpg'),
  sana: require('../../assets/images/people/sana.jpg'),
  mina: require('../../assets/images/people/mina.jpg'),
  rabia: require('../../assets/images/people/rabia.jpg'),
  hamza: require('../../assets/images/people/hamza.jpg'),
  usman: require('../../assets/images/people/usman.jpg'),
  faisal: require('../../assets/images/people/faisal.jpg'),
  hamzaR: require('../../assets/images/people/hamza_r.jpg'),
  ali: require('../../assets/images/people/ali.jpg'),
  bilal: require('../../assets/images/people/bilal.jpg'),
  kamran: require('../../assets/images/people/kamran.jpg'),
  bilalA: require('../../assets/images/people/bilal_a.jpg'),
  imranB: require('../../assets/images/people/imran_b.jpg'),
  imranM: require('../../assets/images/people/imran_m.jpg'),
};

const BY_NAME = {
  // homeowner side: tenants, people asking about rooms, other hosts
  'Ayesha Khan': P.ayesha,
  'Laiba Atiq': P.fatima, // the photo this sample tenant already had
  'Zainab Ali': P.zainab,
  'Nadia Hussain': P.nadia,
  'Sara Ahmed': P.sara,
  'Ali Raza': P.ali,
  'Hamza Iqbal': P.hamza,
  'Usman Tariq': P.usman,
  'Bilal Ahmed': P.bilal,
  'Imran Malik': P.imranM,
  // room-seeker side: possible roommates and room owners
  'Ayesha K.': P.ayesha,
  'Sana M.': P.sana,
  'Mina Q.': P.mina,
  'Hamza R.': P.hamzaR,
  'Bilal A.': P.bilalA,
  'Imran Butt': P.imranB,
  'Nadia Hassan': P.nadia,
  'Faisal Mehmood': P.faisal,
  'Rabia Siddiqui': P.rabia,
  'Kamran Ali': P.kamran,
};

export const photoFor = (name) => BY_NAME[name] ?? null;

// Taller (4:5) versions for the big roommate cards; falls back to the avatar.
const CARD = {
  'Ayesha K.': require('../../assets/images/people/card/ayesha.jpg'),
  'Hamza R.': require('../../assets/images/people/card/hamza_r.jpg'),
  'Sana M.': require('../../assets/images/people/card/sana.jpg'),
  'Bilal A.': require('../../assets/images/people/card/bilal_a.jpg'),
  'Mina Q.': require('../../assets/images/people/card/mina.jpg'),
};
export const cardPhotoFor = (name) => CARD[name] ?? photoFor(name);
export default BY_NAME;
