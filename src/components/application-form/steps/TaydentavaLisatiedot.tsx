import { SelectionGroup, RadioButton, DateInput, Fieldset } from 'hds-react';
import { useEffect, type ChangeEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { ApplicationFormStep } from '../ApplicationFormStep';
import { SelectionGroupItem } from '../SelectionGroupItem';
import type { FormValues } from '../../../types';
import {
  DISPLAY_DATE_FORMAT,
  dateToIso,
  isoToDate,
  isoToDisplay,
  isValidDate,
} from '../../../utils/date';
import styles from '../ApplicationForm.module.css';
import { useTranslation } from 'react-i18next';
import { MarkdownContent } from '../../markdown-content';
import { toLanguage } from '../../../i18n/i18n';
import { configRetrieveOptions } from '../../../api/generated/@tanstack/react-query.gen';

export const TaydentavaLisatiedot = () => {
  const { control, watch, setValue, getValues } = useFormContext<FormValues>();
  const { t, i18n } = useTranslation('lomake');

  const taydentavaVarhaiskasvatus = useWatch({
    control,
    name: 'taydentavaVarhaiskasvatus',
  });

  // Earliest selectable start date, set in the back end's portal config. No limit when empty.
  const { data: portalConfig } = useQuery(configRetrieveOptions());
  const aloitusMinIso = portalConfig?.taydentavaVarhaiskasvatusAloitusMin;
  const aloitusMin = isoToDate(aloitusMinIso);
  const today = new Date();
  const initialMonth = aloitusMin && aloitusMin > today ? aloitusMin : today;

  useEffect(() => {
    if (
      taydentavaVarhaiskasvatus &&
      aloitusMinIso &&
      !getValues('taydentavaVarhaiskasvatusAloitus')
    ) {
      setValue('taydentavaVarhaiskasvatusAloitus', aloitusMinIso);
    }
  }, [taydentavaVarhaiskasvatus, aloitusMinIso, getValues, setValue]);

  // The palvelunTarve options in the next step depend on hoidonTarve, so clear
  // the previous selection when hoidonTarve changes.
  const onHoidonTarveChange =
    (onChange: (event: ChangeEvent<HTMLInputElement>) => void) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event);
      setValue('palvelunTarve', null);
    };

  return (
    <ApplicationFormStep
      data-testid="step-hoidon-tarve"
      title={t('taydentavaLisatiedot.title')}
      headingId="taydentava-lisatiedot-title"
    >
      <MarkdownContent data-testid="text-taydentava-lisatiedot">
        {t('taydentavaLisatiedot.taydentavaLisatiedotText')}
      </MarkdownContent>
      <h3
        className={styles['fields-title']}
        data-testid="title-taydentava-lisatiedot-fields"
      >
        {t('taydentavaLisatiedot.fieldsTitle')}
      </h3>
      <MarkdownContent>
        {t('taydentavaLisatiedot.fieldsDescription')}
      </MarkdownContent>
      <Fieldset heading={''} data-testid="fieldset-aloitus-pvm">
        <Controller
          name="taydentavaVarhaiskasvatusAloitus"
          control={control}
          disabled={!watch('taydentavaVarhaiskasvatus')}
          rules={{
            required: taydentavaVarhaiskasvatus ? t('errors.required') : false,
            validate: (value) =>
              !value ||
              !aloitusMinIso ||
              value >= aloitusMinIso ||
              t('errors.minDate', { date: isoToDisplay(aloitusMinIso) }),
          }}
          render={({ field, fieldState }) => (
            <DateInput
              id="extendedCareStartDate"
              data-testid="date-extended-care-start"
              required={!!taydentavaVarhaiskasvatus}
              label={t('taydentavaLisatiedot.aloitusPvmTitle')}
              initialMonth={initialMonth}
              minDate={aloitusMin}
              dateFormat={DISPLAY_DATE_FORMAT}
              language={toLanguage(i18n.resolvedLanguage)}
              value={isoToDisplay(field.value)}
              onChange={(_, valueAsDate) => {
                field.onChange(
                  isValidDate(valueAsDate) ? dateToIso(valueAsDate) : null,
                );
              }}
              onBlur={field.onBlur}
              disabled={field.disabled}
              invalid={!!fieldState.error}
              errorText={fieldState.error?.message}
            />
          )}
        />
      </Fieldset>
      <Controller
        name="hoidonTarve"
        control={control}
        disabled={!watch('taydentavaVarhaiskasvatus')}
        rules={{
          required: taydentavaVarhaiskasvatus ? t('errors.required') : false,
        }}
        render={({ field, fieldState }) => (
          <SelectionGroup
            className={styles['selection-group']}
            data-testid="group-hoidon-tarve"
            required={!!taydentavaVarhaiskasvatus}
            aria-labelledby="taydentava-lisatiedot-title"
            errorText={fieldState.error?.message}
          >
            <SelectionGroupItem id="paiva-aikainen-item">
              <RadioButton
                id="paiva-aikainen"
                data-testid="rb-paivaaikainen_varhaiskasvatus"
                name={field.name}
                value="paivaaikainen_varhaiskasvatus"
                label={t('vakaOptions.paivaaikainen_varhaiskasvatus')}
                checked={field.value === 'paivaaikainen_varhaiskasvatus'}
                onChange={onHoidonTarveChange(field.onChange)}
                onBlur={field.onBlur}
                disabled={field.disabled}
              />
              <MarkdownContent>
                {t('vakaOptions.paivaaikainen_varhaiskasvatus_description')}
              </MarkdownContent>
            </SelectionGroupItem>
            <SelectionGroupItem id="ymparivuorokautinen-item">
              <RadioButton
                id="vuorohoito"
                data-testid="rb-vuorohoito_varhaiskasvatus"
                name={field.name}
                checked={field.value === 'vuorohoito_varhaiskasvatus'}
                value="vuorohoito_varhaiskasvatus"
                label={t('vakaOptions.vuorohoito_varhaiskasvatus')}
                onChange={onHoidonTarveChange(field.onChange)}
                onBlur={field.onBlur}
                disabled={field.disabled}
              />
              <MarkdownContent>
                {t('vakaOptions.vuorohoito_varhaiskasvatus_description')}
              </MarkdownContent>
            </SelectionGroupItem>
          </SelectionGroup>
        )}
      />
    </ApplicationFormStep>
  );
};
