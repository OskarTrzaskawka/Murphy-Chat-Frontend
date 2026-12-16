/**
 * Names are only spoken with voices installed on this device. Browsers may also
 * offer online voices, which would send people's names to another company.
 */
const localVoices = () =>
  "speechSynthesis" in window
    ? speechSynthesis.getVoices().filter((voice) => voice.localService)
    : [];

/**
 * Whether this device can say names out loud
 */
export const canAnnounce = () =>
  "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

/**
 * Say something out loud
 * @param text Text
 * @param locale Language of the text, such as "pl-PL"
 * @param volume Volume from 0 to 1
 * @returns Whether a suitable voice is installed
 */
export function speak(text: string, locale: string, volume: number) {
  const language = locale.split("-")[0];
  const voices = localVoices();
  const voice =
    voices.find((voice) => voice.lang === locale) ??
    voices.find((voice) => voice.lang.split(/[-_]/)[0] === language);

  if (!voice) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.volume = volume;
  utterance.rate = 1.1;
  speechSynthesis.speak(utterance);
  return true;
}
