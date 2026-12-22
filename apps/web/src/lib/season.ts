/** From November to mid-April there is little to mow, so the site collects spring sign-ups instead. */
export function isSpringSignUpSeason(date = new Date()): boolean {
  const month = date.getMonth() + 1;
  return month >= 11 || month < 4 || (month === 4 && date.getDate() <= 15);
}

/** The year of the next mowing season. */
export function nextSpring(date = new Date()): number {
  return date.getMonth() >= 10 ? date.getFullYear() + 1 : date.getFullYear();
}
