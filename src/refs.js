import {errorKind} from "@ameforge/atlassian-request";

const enc = encodeURIComponent;

const headOf = async (bb, base, ref, mayBeNoBranch) => {
  try {
    return (
      await bb("GET", `${base}/refs/branches/${enc(ref)}?fields=target.hash`)
    ).target.hash;
  } catch (err) {
    if (mayBeNoBranch && errorKind(err.message) === "404") return ref;
    throw err;
  }
};

// The branch is tried first: a branch name like "cafe1234" or "2024a01" also looks like a hash.
export const commitOf = (bb, base, ref) =>
  headOf(bb, base, ref, /^[0-9a-f]{7,40}$/i.test(ref));

export const srcRef = async (bb, base, ref) => {
  const wanted = ref || (await bb("GET", base)).mainbranch?.name || "HEAD";
  // Only the src endpoint cannot take a name with "/" in the path, so it is read at its head commit.
  const resolved = wanted.includes("/")
    ? await headOf(bb, base, wanted, true)
    : wanted;
  return {resolved, wanted};
};

// encodeURI keeps "#", which would cut the rest of the path off as a URL fragment.
export const diffSpec = (from, to) =>
  encodeURI(`${from}..${to}`).replaceAll("#", "%23");
