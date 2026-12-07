import './App.css';
import { useTranslation } from 'react-i18next';
import {
  Footer,
  Header,
  IconSignout,
  IconUser,
  Logo,
  logoFi,
  logoSv,
  SessionEndedHandler,
  useAuthenticatedUser,
  useOidcClientTracking,
  WithAuthenticatedUser,
  WithoutAuthenticatedUser,
} from 'hds-react';
import { Outlet } from 'react-router';
import { toLanguage } from './i18n/i18n';

const TERMS_OF_SERVICE_URL = '/Tietoa palvelusta ja käyttöehdot.pdf';
const ACCESSIBILITY_STATEMENT_URL =
  '/Esiopetukseen_ilmoittautuminen_saavutettavuusseloste.pdf';
const DEFAULT_PRIVACY_POLICY_URL =
  'https://stplattaprod.blob.core.windows.net/strategiatalousprod/varhaiskasvatuksen_esiopetuksen_ja_leikkipuistotoiminnan_asiakkuuden_tietosuojaseloste_0.pdf';

function App() {
  const { t, i18n } = useTranslation('common');
  const language = toLanguage(i18n.resolvedLanguage);
  // useAuthenticatedUser() and With(out)AuthenticatedUser only read the current user;
  // useOidcClientTracking re-renders the header when the login state changes (e.g. right after the login callback).
  useOidcClientTracking();
  const user = useAuthenticatedUser();

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  const languages = [
    { label: 'Suomi', value: 'fi', isPrimary: true },
    { label: 'Svenska', value: 'sv', isPrimary: true },
    { label: 'English', value: 'en', isPrimary: true },
  ];

  return (
    <>
      <Header
        languages={languages}
        onDidChangeLanguage={(newLanguage) => changeLanguage(newLanguage)}
        defaultLanguage={language}
      >
        <Header.ActionBar
          className=""
          frontPageLabel=""
          title=""
          titleHref="/"
          logoHref="/"
          logoAriaLabel={t('header.logoLinkLabel', 'Etusivu')}
          logo={
            <Logo
              src={language === 'sv' ? logoSv : logoFi}
              alt={t('header.logoAlt', 'Helsingin kaupunki')}
            />
          }
        >
          <Header.LanguageSelector />
          <WithAuthenticatedUser>
            <Header.ActionBarItem
              id="action-bar-user"
              label={user?.profile.given_name}
              icon={<IconUser />}
              dropdownClassName="user-menu-dropdown"
              fixedRightPosition
            >
              <Header.LogoutSubmenuButton
                id="btn-logout"
                label={t('login.logout', 'Kirjaudu ulos')}
                icon={<IconSignout />}
                errorLabel={t(
                  'login.logoutError',
                  'Uloskirjautuminen epäonnistui',
                )}
                errorText={t(
                  'login.logoutError',
                  'Uloskirjautuminen epäonnistui',
                )}
                errorCloseAriaLabel={t('close', 'Sulje')}
                loggingOutText={t('login.loggingOut', 'Kirjaudutaan ulos')}
                redirectWithLanguage
              />
            </Header.ActionBarItem>
          </WithAuthenticatedUser>
          <WithoutAuthenticatedUser>
            <Header.LoginButton
              id="btn-header-login"
              label={t('login.button', 'Kirjaudu sisään')}
              errorLabel={t('login.error', 'Kirjautuminen epäonnistui')}
              errorText={t('login.error', 'Kirjautuminen epäonnistui')}
              errorCloseAriaLabel={t('close', 'Sulje')}
              loggingInText={t('login.loggingIn', 'Kirjaudutaan sisään')}
              redirectWithLanguage
              fixedRightPosition
            />
          </WithoutAuthenticatedUser>
        </Header.ActionBar>
      </Header>
      <SessionEndedHandler
        content={{
          title: t('login.sessionEndedTitle', 'Istunto on päättynyt'),
          text: t(
            'login.sessionEndedText',
            'Olet kirjautunut ulos. Kirjaudu uudelleen jatkaaksesi.',
          ),
          buttonText: t('login.logout', 'Kirjaudu ulos'),
          closeButtonLabelText: t('close', 'Sulje'),
        }}
      />
      <section className="main-container">
        <div className="main-content">
          <Outlet />
        </div>
      </section>
      <Footer>
        <Footer.Base
          copyrightHolder={t('footer.copyrightHolder', 'Helsingin kaupunki')}
          copyrightText={t(
            'footer.copyrightText',
            'Kaikki oikeudet pidätetään',
          )}
          backToTopLabel={t('footer.backToTop', 'Takaisin ylös')}
          logoHref="/"
          logo={
            <Logo
              src={language === 'sv' ? logoSv : logoFi}
              alt={t('header.logoAlt', 'Helsingin kaupunki')}
            />
          }
        >
          <Footer.Link
            href={TERMS_OF_SERVICE_URL}
            label={t(
              'footer.termsOfService',
              'Tietoa palvelusta ja käyttöehdot',
            )}
            openInNewTab
            openInNewTabAriaLabel={t(
              'footer.opensInNewTab',
              'Avautuu uudessa välilehdessä.',
            )}
          />
          <Footer.Link
            href={t('footer.privacyPolicyUrl', DEFAULT_PRIVACY_POLICY_URL)}
            label={t('footer.privacyPolicy', 'Tietosuojaseloste')}
            external
            openInNewTab
            openInNewTabAriaLabel={t(
              'footer.opensInNewTab',
              'Avautuu uudessa välilehdessä.',
            )}
            openInExternalDomainAriaLabel={t(
              'footer.opensInExternalDomain',
              'Siirtyy toiseen sivustoon.',
            )}
          />
          <Footer.Link
            href={ACCESSIBILITY_STATEMENT_URL}
            label={t('footer.accessibilityStatement', 'Saavutettavuusseloste')}
            openInNewTab
            openInNewTabAriaLabel={t(
              'footer.opensInNewTab',
              'Avautuu uudessa välilehdessä.',
            )}
          />
        </Footer.Base>
      </Footer>
    </>
  );
}

export default App;
