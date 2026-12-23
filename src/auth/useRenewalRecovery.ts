import {
  getOidcClientEventPayload,
  useOidcClient,
  userUpdatedTrigger,
  useSignalTrackingWithCallback,
} from 'hds-react';
import { useTranslation } from 'react-i18next';

// A token renewal fails when the refresh token was already used
// Logging in again brings the user straight back while the Helsinki-profiili session is still alive.
export const useRenewalRecovery = () => {
  const { i18n } = useTranslation();
  const client = useOidcClient();

  useSignalTrackingWithCallback(userUpdatedTrigger, (signal) => {
    if (getOidcClientEventPayload(signal)?.data) return;
    if (!client.getUser()) return;
    const state = client.getState();
    if (state === 'LOGGING_IN' || state === 'LOGGING_OUT') return;

    void client.login({ language: i18n.resolvedLanguage });
  });
};
