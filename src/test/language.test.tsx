import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider, LanguageSwitcher, useLanguage } from "@/components/language-provider";

function LanguageProbe() {
  const { t } = useLanguage();
  return (
    <div>
      <p data-testid="page-title">{t("page.overview")}</p>
      <LanguageSwitcher />
    </div>
  );
}

describe("dashboard language selection", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("starts in Indonesian and remembers the selected English language", async () => {
    const firstRender = render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>,
    );

    expect(screen.getByTestId("page-title")).toHaveTextContent("Ringkasan Manajemen");
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    await waitFor(() => expect(screen.getByTestId("page-title")).toHaveTextContent("Management Overview"));
    await waitFor(() => expect(window.localStorage.getItem("ulz-dashboard-language")).toBe("en"));

    firstRender.unmount();
    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("page-title")).toHaveTextContent("Management Overview"));
  });
});