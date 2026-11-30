import React from "react";
import { Provider } from "react-redux";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";
import { store } from "@redux/store";
import { RouterProvider } from "./router";

// On the server, collect styled-components CSS for this island and emit it as a
// <style data-styled> tag after the markup. The middleware moves it into <head>;
// on the client styled-components rehydrates from it.
function ServerStyles({ sheet }: { sheet: ServerStyleSheet }) {
  const el = sheet.getStyleElement();
  sheet.seal();
  return <>{el}</>;
}

function Styled({ children }: { children: React.ReactNode }) {
  if (typeof window === "undefined") {
    const sheet = new ServerStyleSheet();
    return (
      <>
        <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>
        <ServerStyles sheet={sheet} />
      </>
    );
  }
  return <>{children}</>;
}

export function withApp<P extends object>(Page: React.ComponentType<P>) {
  return function App(props: P & { slug?: string[] }) {
    return (
      <Styled>
        <RouterProvider slug={props.slug}>
          <Provider store={store}>
            <Page {...props} />
          </Provider>
        </RouterProvider>
      </Styled>
    );
  };
}
