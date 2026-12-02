export const INTRO_PLAYED_KEY = "dabubble:intro-played";
export const INTRO_PLAYED_ATTRIBUTE = "data-intro-played";

export function hideIntroUnlessTabStartsOn(introPath: string): string {
  const key = JSON.stringify(INTRO_PLAYED_KEY);
  const attribute = JSON.stringify(INTRO_PLAYED_ATTRIBUTE);
  const path = JSON.stringify(introPath);
  return `try{if(location.pathname!==${path}||sessionStorage.getItem(${key})){document.documentElement.setAttribute(${attribute},"");sessionStorage.setItem(${key},"1")}}catch(e){}`;
}

export function hasIntroPlayed(): boolean {
  return document.documentElement.hasAttribute(INTRO_PLAYED_ATTRIBUTE);
}

export function rememberIntroStartedIfStorageAllows(): void {
  try {
    sessionStorage.setItem(INTRO_PLAYED_KEY, "1");
  } catch {
    return;
  }
}

export function markIntroPlayed(): void {
  document.documentElement.setAttribute(INTRO_PLAYED_ATTRIBUTE, "");
}
