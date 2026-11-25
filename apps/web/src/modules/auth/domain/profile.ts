/** The signed-in person, as the app thinks about them (not the wire format). */
export type Profile = {
  id: string;
  name: string;
  email: string;
  memberSince: Date;
};
