import { Suspense } from "react";
import IssueIdLabel from "./IssueIdLabel";

export default async function Page(props: PageProps<"/issues/[issueId]">) {
  return (
    <div className="">
      <Suspense fallback={"loading..."}>
        <IssueIdLabel params={props.params} />
      </Suspense>
    </div>
  );
}
