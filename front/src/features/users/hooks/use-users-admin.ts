'use client';

import { useMemo, useState } from 'react';
import { matchesActiveFilter, type ActiveFilter } from '@/lib/active-filter';
import { matchesSearch } from '@/lib/text-search';
import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useEntityForm, type EntityFormResult } from '@/lib/use-entity-form';
import {
  USER_FORM_DEFAULTS,
  userFormSchema,
  type UserFormValues,
} from '../schemas/user-form-schema';
import type { User } from '../schemas/user-schema';
import { createUser, listUsers, updateUser } from '../services/users-service';
import {
  isStaffRole,
  toCreateUserPayload,
  toUpdateUserPayload,
  userToFormValues,
} from '../utils/user-form-values';

export type UseUsersAdminResult = {
  users: User[] | undefined;
  error: unknown;
  reload: () => void;
  search: string;
  setSearch: (value: string) => void;
  active: ActiveFilter;
  setActive: (value: ActiveFilter) => void;
  form: EntityFormResult<UserFormValues, User>;
  toggle: ConfirmActionResult<User>;
};

export function useUsersAdmin(): UseUsersAdminResult {
  const list = useAsync(() => listUsers());
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<ActiveFilter>('all');

  const form = useEntityForm<UserFormValues, User>({
    schema: userFormSchema,
    defaults: USER_FORM_DEFAULTS,
    toValues: userToFormValues,
    save: (values, editing) =>
      editing === undefined
        ? createUser(toCreateUserPayload(values))
        : updateUser(editing.id, toUpdateUserPayload(values)),
    messages: {
      created: 'Usuário cadastrado',
      updated: 'Usuário atualizado',
      fallback: 'Não foi possível salvar o usuário. Tente novamente.',
    },
    onSaved: list.reload,
  });

  const toggle = useConfirmAction<User>({
    run: (user) => updateUser(user.id, { isActive: !user.isActive }),
    successMessage: (user) =>
      user.isActive ? `${user.name} desativado` : `${user.name} reativado`,
    fallback: 'Não foi possível mudar a situação do usuário.',
    onDone: list.reload,
  });

  const users = useMemo(
    () =>
      list.data?.filter(
        (user) =>
          isStaffRole(user.role) &&
          matchesActiveFilter(active, user.isActive) &&
          matchesSearch(search, user.name, user.email),
      ),
    [list.data, search, active],
  );

  return {
    users,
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
