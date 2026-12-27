import { notFound } from "next/navigation";
import { FieldPage, fieldMetadata, questions } from "../FieldPage";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => questions.map(({ slug }) => ({ slug }));

async function getPage({ params }: Props) {
  const { slug } = await params;
  return questions.find((q) => q.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return fieldMetadata(await getPage(props));
}

export default async function QuestionPage(props: Props) {
  return <FieldPage page={await getPage(props)} />;
}
