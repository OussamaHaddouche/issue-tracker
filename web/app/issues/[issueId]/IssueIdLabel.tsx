export default async function IssueIdLabel(
  props: Pick<PageProps<"/issues/[issueId]">, "params">,
) {
  const { issueId } = await props.params;
  return issueId;
}
