ALTER TABLE tenancy.workspace        ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy.workspace        FORCE  ROW LEVEL SECURITY;
ALTER TABLE tenancy.workspace_member ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenancy.workspace_member FORCE  ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rls_workspace__tenant_isolation ON tenancy.workspace;
CREATE POLICY rls_workspace__tenant_isolation
    ON tenancy.workspace
    USING (id = platform.current_workspace_id())
    WITH CHECK (id = platform.current_workspace_id());

DROP POLICY IF EXISTS rls_workspace_member__tenant_isolation ON tenancy.workspace_member;
CREATE POLICY rls_workspace_member__tenant_isolation
    ON tenancy.workspace_member
    USING (workspace_id = platform.current_workspace_id())
    WITH CHECK (workspace_id = platform.current_workspace_id());
