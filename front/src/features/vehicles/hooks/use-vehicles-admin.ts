'use client';

import { useMemo, useState } from 'react';
import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useEntityForm, type EntityFormResult } from '@/lib/use-entity-form';
import { matchesSearch } from '@/lib/text-search';
import {
  VEHICLE_FORM_DEFAULTS,
  vehicleFormSchema,
  type VehicleFormValues,
} from '../schemas/vehicle-form-schema';
import type { Vehicle, VehicleStatus } from '../schemas/vehicle-schema';
import {
  createVehicle,
  listVehicles,
  setVehicleStatus,
  updateVehicle,
} from '../services/vehicles-service';
import { toVehiclePayload, vehicleToFormValues } from '../utils/vehicle-form-values';

export type VehicleStatusFilter = VehicleStatus | 'all';

export type UseVehiclesAdminResult = {
  vehicles: Vehicle[] | undefined;
  error: unknown;
  reload: () => void;
  search: string;
  setSearch: (value: string) => void;
  status: VehicleStatusFilter;
  setStatus: (value: VehicleStatusFilter) => void;
  form: EntityFormResult<VehicleFormValues, Vehicle>;
  toggle: ConfirmActionResult<Vehicle>;
};

// Lista (filtrada na tela), formulário de criar/editar e ativar/desativar.
export function useVehiclesAdmin(): UseVehiclesAdminResult {
  const list = useAsync(() => listVehicles());
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<VehicleStatusFilter>('all');

  const form = useEntityForm<VehicleFormValues, Vehicle>({
    schema: vehicleFormSchema,
    defaults: VEHICLE_FORM_DEFAULTS,
    toValues: vehicleToFormValues,
    save: (values, editing) =>
      editing === undefined
        ? createVehicle(toVehiclePayload(values))
        : updateVehicle(editing.id, toVehiclePayload(values)),
    messages: {
      created: 'Veículo cadastrado',
      updated: 'Veículo atualizado',
      fallback: 'Não foi possível salvar o veículo. Tente novamente.',
    },
    onSaved: list.reload,
  });

  const toggle = useConfirmAction<Vehicle>({
    run: (vehicle) =>
      setVehicleStatus(vehicle.id, vehicle.status === 'inactive' ? 'active' : 'inactive'),
    successMessage: (vehicle) =>
      vehicle.status === 'inactive'
        ? `Veículo ${vehicle.plate} reativado`
        : `Veículo ${vehicle.plate} desativado`,
    fallback: 'Não foi possível mudar o status do veículo.',
    onDone: list.reload,
  });

  const vehicles = useMemo(
    () =>
      list.data?.filter(
        (vehicle) =>
          (status === 'all' || vehicle.status === status) &&
          matchesSearch(search, vehicle.plate, vehicle.brand, vehicle.model),
      ),
    [list.data, search, status],
  );

  return {
    vehicles,
    error: list.error,
    reload: list.reload,
    search,
    setSearch,
    status,
    setStatus,
    form,
    toggle,
  };
}
