// The site's Microsoft Clarity tag. The project id is public (not a secret).
// Official bootstrap: the collector URL is built at runtime as
// "https://www.clarity.ms/tag/" + projectId, so the joined string is not in the HTML.
const CLARITY_PROJECT_ID = "zl4gzdtang";

const clarityBootstrap = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_PROJECT_ID}");`;

/** Executable Clarity bootstrap for the document head. PageRenderer and the
 * 404 document own `<head>`; this is the site's tag, not a platform stamp. */
export function ClarityTag() {
  return <script type="text/javascript" dangerouslySetInnerHTML={{ __html: clarityBootstrap }} />;
}
