'use client';

import { Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { ActiveToggleDialog } from '@/components/ui/active-toggle-dialog';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { FormPanel } from '@/components/ui/form-panel';
import { ListFilters } from '@/components/ui/list-filters';
import { ManagementLayout } from '@/components/ui/management-layout';
import { RowActions } from '@/components/ui/row-actions';
import { ACTIVE_FILTER_OPTIONS } from '@/lib/active-filter';
import { useUsersAdmin } from '../hooks/use-users-admin';
import type { User } from '../schemas/user-schema';
import { USER_COLUMNS } from './user-columns';
import { UserFormFields } from './user-form-fields';

function describeToggle(user: User, isReactivating: boolean): string {
  return isReactivating
    ? `${user.name} volta a poder entrar no sistema.`
    : `${user.name} perde o acesso ao sistema. O histórico é mantido.`;
}

// Tela só do admin (a rota já bloqueia os outros papéis).
export function UsersScreen(): ReactElement {
  const admin = useUsersAdmin();
  const { form, toggle } = admin;
  const isEditing = form.editing !== undefined;

  const panel = form.isOpen ? (
    <FormPanel
      title={form.editing === undefined ? 'Novo usuário' : `Editar ${form.editing.name}`}
      submitLabel={isEditing ? 'Salvar' : 'Cadastrar'}
      isSaving={form.isSaving}
      saveError={form.saveError}
      onClose={form.close}
      onSubmit={form.submit}
    >
      <UserFormFields form={form.form} isEditing={isEditing} />
    </FormPanel>
  ) : null;

  return (
    <ManagementLayout
      title="Usuários"
      subtitle="Equipe interna e papéis de acesso"
      createLabel="Novo usuário"
      onCreate={form.openCreate}
      filters={
        <ListFilters
          searchLabel="Buscar por nome ou e-mail"
          search={admin.search}
          onSearchChange={admin.setSearch}
          options={ACTIVE_FILTER_OPTIONS}
          selectLabel="Filtrar por situação"
          selected={admin.active}
          onSelectedChange={admin.setActive}
        />
      }
      panel={panel}
    >
      <AsyncContent
        data={admin.users}
        error={admin.error}
        onRetry={admin.reload}
        errorMessage="Não foi possível carregar os usuários."
        empty={{
          icon: Users,
          title: 'Nenhum usuário encontrado',
          description: 'Cadastre um usuário ou ajuste a busca.',
        }}
      >
        {(users) => (
          <DataTable
            caption="Usuários"
            rows={users}
            columns={USER_COLUMNS}
            getRowId={(user) => user.id}
            selectedId={form.isOpen ? form.editing?.id : undefined}
            actions={(user) => (
              <RowActions
                name={user.name}
                isInactive={!user.isActive}
                onEdit={() => form.openEdit(user)}
                onToggle={() => toggle.request(user)}
              />
            )}
          />
        )}
      </AsyncContent>
      <ActiveToggleDialog
        toggle={toggle}
        noun="usuário"
        isActive={(user) => user.isActive}
        describe={describeToggle}
      />
    </ManagementLayout>
  );
}
