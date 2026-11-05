import { vi } from "vitest";
import type { ExtensionErrorReports, ExtensionSuspicion } from "./error-reports.ts";


export class ExtensionErrorReportsStub implements Pick<ExtensionErrorReports, "suspect" | "erred"> {
  public suspectSpy = vi.fn<(suspicion: ExtensionSuspicion) => void>();

  public erredSpy = vi.fn<(error: unknown) => void>();

  public suspect(suspicion: ExtensionSuspicion): void {
    this.suspectSpy(suspicion);
  }

  public erred(error: unknown): void {
    this.erredSpy(error);
  }
}
