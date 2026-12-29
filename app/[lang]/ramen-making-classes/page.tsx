import { LANGS } from "@/lib/i18n";
import { ActivityGuide, activityMeta, type GuideProps } from "@/components/site/activity-guide";

export const generateStaticParams = () => LANGS.map(lang=>({lang}));
export function generateMetadata(props: GuideProps) { return activityMeta(props, "ramen"); }
export default function Page({params}: GuideProps) { return <ActivityGuide params={params} kind="ramen"/>; }
