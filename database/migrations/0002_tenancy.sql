CREATE TABLE IF NOT EXISTS tenancy.user_account (
    id                  uuid PRIMARY KEY,
    email               citext,
    phone_e164          text,
    email_verified_at   timestamptz,
    phone_verified_at   timestamptz,
    display_name        text NOT NULL,
    preferred_locale    text NOT NULL DEFAULT 'id-ID',
    status              text NOT NULL DEFAULT 'active',
    failed_login_count  smallint NOT NULL DEFAULT 0,
    locked_until        timestamptz,
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now(),
    deleted_at          timestamptz,

    CONSTRAINT ck_user_account__status
        CHECK (status IN ('active','suspended','pending_deletion')),
    CONSTRAINT ck_user_account__identifier_present
        CHECK (email IS NOT NULL OR phone_e164 IS NOT NULL),
    CONSTRAINT ck_user_account__display_name_length
        CHECK (char_length(display_name) BETWEEN 1 AND 120)
);

CREATE UNIQUE INDEX IF NOT EXISTS uxp_user_account__email_active
    ON tenancy.user_account (email)
    WHERE deleted_at IS NULL AND email IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uxp_user_account__phone_active
    ON tenancy.user_account (phone_e164)
    WHERE deleted_at IS NULL AND phone_e164 IS NOT NULL;

CREATE TABLE IF NOT EXISTS tenancy.workspace (
    id              uuid PRIMARY KEY,
    kind            text NOT NULL,
    name            text NOT NULL,
    owner_user_id   uuid NOT NULL REFERENCES tenancy.user_account(id) ON DELETE RESTRICT,
    country_code    char(2) NOT NULL DEFAULT 'ID',
    data_region     text NOT NULL DEFAULT 'id-primary',
    brand_kit       jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_brand_locked boolean NOT NULL DEFAULT false,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    deleted_at      timestamptz,

    CONSTRAINT ck_workspace__kind CHECK (kind IN ('personal','organization')),
    CONSTRAINT ck_workspace__data_region
        CHECK (data_region IN ('id-primary','id-gov','sea-1'))
);

CREATE UNIQUE INDEX IF NOT EXISTS uxp_workspace__one_personal_per_user
    ON tenancy.workspace (owner_user_id)
    WHERE kind = 'personal' AND deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS tenancy.workspace_member (
    id              uuid PRIMARY KEY,
    workspace_id    uuid NOT NULL REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    workspace_role  text NOT NULL,
    invited_by      uuid,
    joined_at       timestamptz,
    revoked_at      timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT ck_workspace_member__role
        CHECK (workspace_role IN ('admin','member','billing','viewer')),
    CONSTRAINT uq_workspace_member__workspace_user UNIQUE (workspace_id, user_id)
);

CREATE TABLE IF NOT EXISTS tenancy.user_session (
    id                 uuid PRIMARY KEY,
    user_id            uuid NOT NULL REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    refresh_token_hash bytea NOT NULL,
    device_fingerprint text,
    ip_first_seen      inet,
    issued_at          timestamptz NOT NULL DEFAULT now(),
    expires_at         timestamptz NOT NULL,
    revoked_at         timestamptz,
    rotated_from_id    uuid,

    CONSTRAINT uq_user_session__refresh_hash UNIQUE (refresh_token_hash),
    CONSTRAINT ck_user_session__expiry_after_issue CHECK (expires_at > issued_at)
);

CREATE INDEX IF NOT EXISTS ix_user_session__user_active
    ON tenancy.user_session (user_id) WHERE revoked_at IS NULL;

DROP TRIGGER IF EXISTS trg_user_account__touch ON tenancy.user_account;
CREATE TRIGGER trg_user_account__touch
    BEFORE UPDATE ON tenancy.user_account
    FOR EACH ROW EXECUTE FUNCTION platform.touch_updated_at();

GRANT SELECT, INSERT, UPDATE ON
    tenancy.user_account, tenancy.workspace,
    tenancy.workspace_member, tenancy.user_session
TO invitium_app;
