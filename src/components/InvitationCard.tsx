import { useEffect, useState } from 'react';
import { useLang } from '../i18n';
import { applyInlineDateSync } from '../lib/dateSync';
import { getLoc, useLiveConfig } from '../liveConfig';
import { useStudioLang } from '../studioI18n';
import { Editable } from './Editable';
import { HeroVideo } from './HeroVideo';
import { Divider } from './Ornaments';
import { ScrollDownCue } from './ScrollDownCue';

export function InvitationCard() {
  const { t, dir, lang } = useLang();
  const { config, setConfig, isGuestView, isPreviewMode, setPhotoModalOpen } = useLiveConfig();
  const canEdit = !isGuestView && !isPreviewMode;
  const { st, studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 40) setScrolled(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToDetails = () => {
    document.getElementById('invitation-details')?.scrollIntoView({ behavior: 'smooth' });
  };

  const setLocField = (field: 'heroKicker' | 'groom' | 'bride' | 'heroDate' | 'inviteTitle' | 'inviteSalutation' | 'inviteMessage', val: string) => {
    setConfig((prev) => ({
      ...prev,
      [field]: { ...prev[field], [lang]: val },
    }));
  };

  const groomText = getLoc(config.groom, lang);
  const brideText = getLoc(config.bride, lang);
  const ampText = getLoc(config.coupleAmpersand, lang, t.hero.amp);
  const heroKicker = getLoc(config.heroKicker, lang);
  const heroDate = getLoc(config.heroDate, lang);
  const inviteTitle = getLoc(config.inviteTitle, lang);
  const inviteSalutation = getLoc(config.inviteSalutation, lang);
  const inviteMessage = getLoc(config.inviteMessage, lang);

  return (
    <div className="invitation-main" dir={dir}>
      <section
        className={`hero-fullscreen${canEdit ? ' hero-fullscreen--editable' : ''}`}
        onClick={(e) => {
          if (!canEdit) return;
          const target = e.target as HTMLElement | null;
          if (target?.closest('.editable-target') || target?.closest('button') || target?.closest('a')) return;
          setPhotoModalOpen(true);
        }}
        title={canEdit ? st.changeCoverPill : undefined}
      >
        <div className="hero-fullscreen__media">
          <HeroVideo preview={false} />
        </div>

        <div className="hero-gradient-top" />
        <div className="hero-gradient-bottom" />

        {canEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPhotoModalOpen(true);
            }}
            className="hero-photo-edit-pill"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span>{st.changeCoverPill}</span>
          </button>
        )}

        <div className="hero-fullscreen__content lang-fade">
          <Editable
            id="hero.kicker"
            label={isAr ? 'العنوان العلوي للغلاف' : 'Hero Kicker'}
            as="p"
            className="hero-kicker"
            value={heroKicker}
            onChangeText={(v) => setLocField('heroKicker', v)}
          >
            {heroKicker}
          </Editable>

          <h1
            className="hero-names hero-names--inline"
            aria-label={config.showCoupleAmpersand ? `${groomText} & ${brideText}` : groomText}
          >
            <Editable
              id="hero.groom"
              label={
                config.showCoupleAmpersand
                  ? isAr
                    ? 'الاسم الأول'
                    : 'First Name'
                  : isAr
                    ? 'الاسم / العنوان الرئيسي'
                    : 'Main Name / Title'
              }
              as="span"
              className="hero-name"
              value={groomText}
              onChangeText={(v) => setLocField('groom', v)}
            >
              {groomText}
            </Editable>

            {config.showCoupleAmpersand && (
              <>
                <Editable
                  id="hero.amp"
                  label={isAr ? 'علامة الربط (&)' : 'Ampersand (&)'}
                  as="span"
                  className="hero-amp"
                  value={ampText}
                  onChangeText={(v) =>
                    setConfig((prev) => ({
                      ...prev,
                      coupleAmpersand: { ...prev.coupleAmpersand, [lang]: v },
                    }))
                  }
                >
                  {ampText}
                </Editable>
                <Editable
                  id="hero.bride"
                  label={isAr ? 'الاسم الثاني' : 'Second Name'}
                  as="span"
                  className="hero-name"
                  value={brideText}
                  onChangeText={(v) => setLocField('bride', v)}
                >
                  {brideText}
                </Editable>
              </>
            )}
          </h1>

          <Editable
            id="hero.date"
            label={isAr ? 'تاريخ الغلاف' : 'Hero Date'}
            editorKind="date"
            as="p"
            className="hero-date"
            value={heroDate}
            onChangeText={(v) => setConfig((prev) => applyInlineDateSync(prev, lang, v))}
          >
            {heroDate}
          </Editable>
        </div>

        <ScrollDownCue hidden={scrolled} onClick={scrollToDetails} ariaLabel={t.hero.scrollDown} />
      </section>

      {config.sections.intro && (
        <section id="invitation-details" className="invitation-intro">
          <div className="invitation-intro__container">
            {config.showBismillah && (
              <Editable
                id="intro.bismillah"
                label={isAr ? 'البسملة' : 'Bismillah'}
                as="p"
                className="verse-bismillah"
                value={config.bismillahText}
                onChangeText={(v) => setConfig((prev) => ({ ...prev, bismillahText: v }))}
                onDelete={() => setConfig((prev) => ({ ...prev, showBismillah: false }))}
                deleteLabel={isAr ? 'حذف' : 'Remove'}
              >
                <span lang="ar" dir="rtl">
                  {config.bismillahText}
                </span>
              </Editable>
            )}

            {config.showVerse && (
              <>
                <Editable
                  id="intro.verse"
                  label={isAr ? 'الآية الكريمة / العبارة' : 'Verse / Quote'}
                  as="p"
                  className="verse"
                  multiline
                  value={config.verse}
                  onChangeText={(v) => setConfig((prev) => ({ ...prev, verse: v }))}
                  onDelete={() => setConfig((prev) => ({ ...prev, showVerse: false }))}
                  deleteLabel={isAr ? 'حذف الآية' : 'Remove Verse'}
                >
                  <span lang="ar" dir="rtl">
                    {config.verse}
                  </span>
                </Editable>
                <Editable
                  id="intro.verseRef"
                  label={isAr ? 'اسم السورة / المرجع' : 'Verse Reference'}
                  as="p"
                  className="verse-ref"
                  value={config.verseRef}
                  onChangeText={(v) => setConfig((prev) => ({ ...prev, verseRef: v }))}
                >
                  {config.verseRef.split('·').map((part, i) => (
                    <span key={i} className="verse-ref__part">
                      {i > 0 && <span className="verse-ref__sep" aria-hidden="true" />}
                      {part.trim()}
                    </span>
                  ))}
                </Editable>
              </>
            )}

            <Editable id="ornament.dividerTop" label={isAr ? 'الزخرفة' : 'Ornament'} as="div" className="inline-block w-full">
              <Divider className="card-divider" />
            </Editable>

            <div className="lang-fade">
              <Editable
                id="intro.title"
                label={isAr ? 'عنوان الدعوة' : 'Invitation Title'}
                as="h2"
                className="invite-title foil-ink"
                value={inviteTitle}
                onChangeText={(v) => setLocField('inviteTitle', v)}
              >
                {inviteTitle}
              </Editable>
              <Editable
                id="intro.salutation"
                label={isAr ? 'التحية الترحيبية' : 'Salutation'}
                as="p"
                className="invite-salutation"
                value={inviteSalutation}
                onChangeText={(v) => setLocField('inviteSalutation', v)}
              >
                {inviteSalutation}
              </Editable>
              <Editable
                id="intro.message"
                label={isAr ? 'نص الدعوة' : 'Invitation Message'}
                as="p"
                className="phrasing"
                multiline
                value={inviteMessage}
                onChangeText={(v) => setLocField('inviteMessage', v)}
              >
                {inviteMessage}
              </Editable>
            </div>

            <Editable id="ornament.dividerBottom" label={isAr ? 'الزخرفة' : 'Ornament'} as="div" className="inline-block w-full">
              <Divider className="card-divider card-divider--end" />
            </Editable>
            <div className="card-monogram" dir="ltr">
              <Editable
                id="intro.monogramLeft"
                label={st.s1SealLeft}
                as="span"
                value={config.monogramLeft}
                onChangeText={(v) => setConfig((prev) => ({ ...prev, monogramLeft: v.slice(0, 2).toUpperCase() }))}
              >
                {config.monogramLeft}
              </Editable>
              {config.showCoupleAmpersand && (
                <>
                  <Editable
                    id="intro.monogramAmp"
                    label={isAr ? 'علامة الربط (&)' : 'Monogram (&)'}
                    as="span"
                    value={ampText}
                    onChangeText={(v) =>
                      setConfig((prev) => ({
                        ...prev,
                        coupleAmpersand: { ...prev.coupleAmpersand, [lang]: v },
                      }))
                    }
                  >
                    <i>{ampText}</i>
                  </Editable>
                  <Editable
                    id="intro.monogramRight"
                    label={st.s1SealRight}
                    as="span"
                    value={config.monogramRight}
                    onChangeText={(v) => setConfig((prev) => ({ ...prev, monogramRight: v.slice(0, 2).toUpperCase() }))}
                  >
                    {config.monogramRight}
                  </Editable>
                </>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
