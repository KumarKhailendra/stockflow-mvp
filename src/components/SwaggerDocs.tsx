"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    SwaggerUIBundle?: (options: {
      url: string;
      dom_id: string;
      presets?: unknown[];
      layout?: string;
    }) => void;
    SwaggerUIStandalonePreset?: unknown;
  }
}

const SWAGGER_VERSION = "5.30.2";

export default function SwaggerDocs() {
  useEffect(() => {
    const cssId = "swagger-ui-css";
    const scriptId = "swagger-ui-script";

    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = `https://unpkg.com/swagger-ui-dist@${SWAGGER_VERSION}/swagger-ui.css`;
      document.head.appendChild(link);
    }

    const renderSwagger = () => {
      if (!window.SwaggerUIBundle) {
        return;
      }

      window.SwaggerUIBundle({
        url: "/api/openapi",
        dom_id: "#swagger-ui",
        presets: window.SwaggerUIStandalonePreset
          ? [window.SwaggerUIStandalonePreset]
          : undefined,
        layout: "BaseLayout",
      });
    };

    const existingScript = document.getElementById(scriptId);

    if (existingScript) {
      renderSwagger();
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://unpkg.com/swagger-ui-dist@${SWAGGER_VERSION}/swagger-ui-bundle.js`;
    script.async = true;
    script.onload = renderSwagger;
    document.body.appendChild(script);
  }, []);

  return <div id="swagger-ui" />;
}
