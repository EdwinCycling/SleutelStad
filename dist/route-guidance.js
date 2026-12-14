export function shouldNudgeCityShop({streetRoute, rewardDone, completedCount}) {
  return streetRoute === true && rewardDone === true && completedCount === 1;
}

export function streetShopNudge(amount = 12) {
  return `Je hebt ${amount} dukaten verdiend. Druk op R voor de radar en vind De Steenwerf. Of speel verder met de opdrachten.`;
}

export function canOpenDevPrototypes(location) {
  return ['localhost','127.0.0.1','[::1]','::1'].includes(location.hostname) &&
    new URLSearchParams(location.search).get('proeven') === '1';
}
