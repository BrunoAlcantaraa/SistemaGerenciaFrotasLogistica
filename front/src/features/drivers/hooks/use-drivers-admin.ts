'use client';

import { useMemo, useState } from 'react';
import { matchesActiveFilter, type ActiveFilter } from '@/lib/active-filter';
import { matchesSearch } from '@/lib/text-search';
import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useEntityForm, type EntityFormResult } from '@/lib/use-entity-form';
import {
  DRIVER_FORM_DEFAULTS,
  driverFormSchema,
  type DriverFormValues,
} from '../schemas/driver-form-schema';
import type { Driver } from '../schemas/driver-schema';
import { createDriver, listDrivers, updateDriver } from '../services/drivers-service';
import {
  driverToFormValues,
  toCreateDriverPayload,
  toDriverLicensePayload,
} from '../utils/driver-form-values';

export type UseDriversAdminResult = {
  drivers: Driver[] | undefined;
  error: unknown;
  reload: () => void;
  search: string;
  setSearch: (value: string) => void;
  active: ActiveFilter;
  setActive: (value: ActiveFilter) => void;
  form: EntityFormResult<DriverFormValues, Driver>;
  toggle: ConfirmActionResult<Driver>;
};

export function useDriversAdmin(): UseDriversAdminResult {
  const list = useAsync(() => listDrivers());
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<ActiveFilter>('active');

  const form = useEntityForm<DriverFormValues, Driver>({
    schema: driverFormSchema,
    defaults: DRIVER_FORM_DEFAULTS,
    toValues: driverToFormValues,
    save: (values, editing) =>
      editing === undefined
        ? createDriver(toCreateDriverPayload(values))
        : updateDriver(editing.id, toDriverLicensePayload(values)),
    messages: {
      created: 'Motorista cadastrado',
      updated: 'Motorista atualizado',
      fallback: 'Não foi possível salvar o motorista. Tente novamente.',
    },
    onSaved: list.reload,
  });

  const toggle = useConfirmAction<Driver>({
    run: (driver) => updateDriver(driver.id, { isActive: !driver.isActive }),
    successMessage: (driver) =>
      driver.isActive ? `${driver.name} desativado` : `${driver.name} reativado`,
    fallback: 'Não foi possível mudar a situação do motorista.',
    onDone: list.reload,
  });

  const drivers = useMemo(
    () =>
      list.data?.filter(
        (driver) =>
          matchesActiveFilter(active, driver.isActive) &&
          matchesSearch(search, driver.name, driver.email, driver.cpf, driver.licenseNumber),
      ),
    [list.data, search, active],
  );

  return {
    drivers,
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
