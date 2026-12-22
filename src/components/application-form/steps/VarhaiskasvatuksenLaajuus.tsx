import { SelectionGroup, RadioButton, NumberInput, Fieldset } from 'hds-react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { ApplicationFormStep } from '../ApplicationFormStep';
import { SelectionGroupItem } from '../SelectionGroupItem';
import type { FormValues } from '../../../types';
import type { PalvelunTarveEnum } from '../../../api/generated/types.gen';
import styles from '../ApplicationForm.module.css';
import { useTranslation } from 'react-i18next';
import { MarkdownContent } from '../../markdown-content';

const VAKA_OPTIONS: PalvelunTarveEnum[] = [
  'esiopetus_4h_1h_vaka',
  'esiopetus_4h_1_3h_vaka',
  'esiopetus_4h_3_4h_vaka',
  'esiopetus_4h_4_6h_vaka',
];

const VUOROHOITO_OPTIONS: PalvelunTarveEnum[] = [
  'esiopetus_4h_61_100h_vuoroh',
  'esiopetus_4h_101_160h_vuoroh',
  'esiopetus_4h_160h_vuoroh',
];
const ARKIPOISSAOLOT_MIN = 0;
const ARKIPOISSAOLOT_MAX = 12;

export const VarhaiskasvatuksenLaajuus = () => {
  const { control, watch } = useFormContext<FormValues>();
  const { t } = useTranslation('lomake');

  const taydentavaVarhaiskasvatus = useWatch({
    control,
    name: 'taydentavaVarhaiskasvatus',
  });
  const hoidonTarve = useWatch({ control, name: 'hoidonTarve' });

  const isVuorohoito = hoidonTarve === 'vuorohoito_varhaiskasvatus';
  const palvelunTarveOptions = isVuorohoito ? VUOROHOITO_OPTIONS : VAKA_OPTIONS;
  // Resolves e.g. title_vuorohoito_varhaiskasvatus, falling back to title when the key is missing.
  const hoidonTarveContext = { context: hoidonTarve ?? undefined };

  return (
    <ApplicationFormStep
      data-testid="step-varhaiskasvatuksen-laajuus"
      title={t('varhaiskasvatuksenLaajuus.title', hoidonTarveContext)}
    >
      <MarkdownContent data-testid="text-varhaiskasvatuksen-laajuus">
        {t('varhaiskasvatuksenLaajuus.varhaiskasvatuksenLaajuusText')}
      </MarkdownContent>
      <Fieldset
        heading={t(
          'varhaiskasvatuksenLaajuus.selectionGroupLabel',
          hoidonTarveContext,
        )}
        data-testid="fieldset-palvelun-tarve"
      >
        <Controller
          name="palvelunTarve"
          control={control}
          disabled={!watch('taydentavaVarhaiskasvatus')}
          rules={{
            required: taydentavaVarhaiskasvatus ? t('errors.required') : false,
          }}
          render={({ field, fieldState }) => (
            <SelectionGroup
              className={styles['selection-group']}
              data-testid="group-palvelun-tarve"
              required={!!taydentavaVarhaiskasvatus}
              errorText={fieldState.error?.message}
            >
              {palvelunTarveOptions.map((value) => (
                <SelectionGroupItem key={value} id={`${value}-item`}>
                  <RadioButton
                    id={value.replace('esiopetus_', '')}
                    data-testid={`rb-${value}`}
                    name={field.name}
                    value={value}
                    label={t(`vakaOptions.${value}`)}
                    checked={field.value === value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    disabled={field.disabled}
                  />
                </SelectionGroupItem>
              ))}
            </SelectionGroup>
          )}
        />
      </Fieldset>
      {!isVuorohoito && (
        <Fieldset
          heading={t('varhaiskasvatuksenLaajuus.arkipoissaolotTitle')}
          data-testid="fieldset-arkipoissaolot"
        >
          <MarkdownContent data-testid="text-arkipoissaolot">
            {t('varhaiskasvatuksenLaajuus.arkipoissaolotText')}
          </MarkdownContent>
          <Controller
            name="arkipoissaolotLkm"
            control={control}
            disabled={!watch('taydentavaVarhaiskasvatus')}
            rules={{
              required: taydentavaVarhaiskasvatus
                ? t('varhaiskasvatuksenLaajuus.arkipoissaolotRequired')
                : false,
              min: {
                value: ARKIPOISSAOLOT_MIN,
                message: t('varhaiskasvatuksenLaajuus.arkipoissaolotMin'),
              },
              max: {
                value: ARKIPOISSAOLOT_MAX,
                message: t('varhaiskasvatuksenLaajuus.arkipoissaolotMax'),
              },
              validate: (value) =>
                value == null ||
                Number.isInteger(value) ||
                t('errors.arkipoissaolotInteger'),
            }}
            render={({ field, fieldState }) => (
              <NumberInput
                id="arki-poissaolot"
                data-testid="input-arki-poissaolot"
                required={!!taydentavaVarhaiskasvatus}
                label={t('varhaiskasvatuksenLaajuus.arkipoissaolotLabel')}
                min={ARKIPOISSAOLOT_MIN}
                max={ARKIPOISSAOLOT_MAX}
                step={1}
                minusStepButtonAriaLabel={t('numberInput.decrease')}
                plusStepButtonAriaLabel={t('numberInput.increase')}
                value={field.value ?? ''}
                onChange={(e) =>
                  field.onChange(
                    e.target.value === '' ? null : Number(e.target.value),
                  )
                }
                onBlur={field.onBlur}
                disabled={field.disabled}
                invalid={!!fieldState.error}
                errorText={fieldState.error?.message}
              />
            )}
          />
        </Fieldset>
      )}
    </ApplicationFormStep>
  );
};
