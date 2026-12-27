import { FieldPage, fieldMetadata, index } from "./FieldPage";

export const metadata = fieldMetadata(index);

export default function Fieldwork() {
  return <FieldPage page={index} />;
}
