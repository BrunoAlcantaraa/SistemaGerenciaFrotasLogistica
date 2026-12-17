'use client';

import { useMemo, useState } from 'react';
import { matchesActiveFilter, type ActiveFilter } from '@/lib/active-filter';
import { matchesSearch } from '@/lib/text-search';
import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useEntityForm, type EntityFormResult } from '@/lib/use-entity-form';
import {
  DISTRIBUTION_CENTER_FORM_DEFAULTS,
  distributionCenterFormSchema,
  type DistributionCenterFormValues,
} from '../schemas/distribution-center-form-schema';
import type { DistributionCenter } from '../schemas/distribution-center-schema';
import {
  createDistributionCenter,
  listDistributionCenters,
  updateDistributionCenter,
} from '../services/distribution-centers-service';
import { centerToFormValues, toCenterPayload } from '../utils/distribution-center-form-values';

export type UseDistributionCentersAdminResult = {
  centers: DistributionCenter[] | undefined;
  error: unknown;
  reload: () => void;
  search: string;
  setSearch: (value: string) => void;
  active: ActiveFilter;
  setActive: (value: ActiveFilter) => void;
  form: EntityFormResult<DistributionCenterFormValues, DistributionCenter>;
  toggle: ConfirmActionResult<DistributionCenter>;
};

export function useDistributionCentersAdmin(): UseDistributionCentersAdminResult {
  const list = useAsync(() => listDistributionCenters());
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<ActiveFilter>('all');

  const form = useEntityForm<DistributionCenterFormValues, DistributionCenter>({
    schema: distributionCenterFormSchema,
    defaults: DISTRIBUTION_CENTER_FORM_DEFAULTS,
    toValues: centerToFormValues,
    save: (values, editing) =>
      editing === undefined
        ? createDistributionCenter(toCenterPayload(values))
        : updateDistributionCenter(editing.id, toCenterPayload(values)),
    messages: {
      created: 'Centro de distribuição cadastrado',
      updated: 'Centro de distribuição atualizado',
      fallback: 'Não foi possível salvar o centro. Tente novamente.',
    },
    onSaved: list.reload,
  });

  const toggle = useConfirmAction<DistributionCenter>({
    run: (center) => updateDistributionCenter(center.id, { isActive: !center.isActive }),
    successMessage: (center) =>
      center.isActive ? `${center.name} desativado` : `${center.name} reativado`,
    fallback: 'Não foi possível mudar a situação do centro.',
    onDone: list.reload,
  });

  const centers = useMemo(
    () =>
      list.data?.filter(
        (center) =>
          matchesActiveFilter(active, center.isActive) &&
          matchesSearch(search, center.name, center.city, center.address),
      ),
    [list.data, search, active],
  );

  return {
    centers,
    error: list.error,
    reload: list.reload,
    search,
    setSearch,
    active,
    setActive,
    form,
    toggle,
  };
}
