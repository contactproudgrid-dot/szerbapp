// Előnézetben nincs service worker, ezért frissítés sincs.
export const useRegisterSW = () => ({
  needRefresh: [false] as [boolean],
  updateServiceWorker: async (_reload?: boolean) => {},
});
