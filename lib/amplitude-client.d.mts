export const CONSENT_KEY: string;
export const SDK_URL: string;
export const HELP_SEARCH_EVENT: string;
export function dispatchHelpSearchResults(queryLength: number, displayedResults: number): boolean;
export interface AmplitudeController {
  configured: boolean;
  getChoice(): 'yes' | 'no' | null;
  start(): Promise<boolean>;
  setChoice(choice: 'yes' | 'no'): Promise<boolean>;
  pageView(): boolean;
  onClick(event: MouseEvent): void;
  onSearchResults(event: Event): boolean;
  dispose(): void;
}
export function createAmplitudeController(options: {apiKey: string; build?: string}): AmplitudeController;
