import Script from "next/script";

export function Clarity() {
  const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();
  if (!projectId || !/^[a-z0-9]+$/i.test(projectId)) return null;

  return (
    <Script id="tactic-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){if(c.location.pathname.startsWith("/editor/")||new URLSearchParams(c.location.search).has("platform"))return;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(projectId)});`}
    </Script>
  );
}
