import { demoFamilies } from "./demo-loaders";
import { composeSections } from "./compose-sections";

// The server-rendered index and tests enumerate the same modules as the client.
const sources = await Promise.all(demoFamilies.map((family) => family.load()));
export const docSections = composeSections(Object.assign({}, ...sources));
