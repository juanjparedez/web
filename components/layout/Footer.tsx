'use client';

import React from 'react';
import { Layout, Typography, Space } from 'antd';
import { GithubOutlined, MailOutlined } from '@ant-design/icons';
import NextLink from 'next/link';
import { useTranslations } from 'next-intl';
import { useNavGroups } from './navConfig';
import styles from './footer.module.css';

const { Footer: AntFooter } = Layout;
const { Text, Link } = Typography;

const socialLinks = [
  { icon: <GithubOutlined />, href: 'https://github.com/juanjparedez/web', label: 'GitHub' },
  { icon: <MailOutlined />, href: 'mailto:contacto@openhios.dev', label: 'Email' },
];

export function Footer() {
  const copy = useTranslations('Footer');
  const groups = useNavGroups();

  return (
    <AntFooter
      className={styles.footer}
      style={{
        padding: '48px 24px',
        background: 'var(--hios-bg-secondary)',
        borderTop: '1px solid var(--hios-border)',
      }}
    >
      <div className={styles.inner}>
        <div className={styles.signature}>
          <span>
            HIOS<span className={styles.dot}>.</span>
          </span>
          <span>
            HI OPEN SYSTEMS
            <br />
            HARDWARE / SOFTWARE
          </span>
        </div>

        <nav className={styles.columns} aria-label={copy('navigation')}>
          {groups.map((group) => (
            <div key={group.id} className={styles.column}>
              <span className={styles.columnKicker}>{group.kicker}</span>
              {[...group.items, ...(group.secondaryItems ?? [])].map((item) => (
                <NextLink key={item.href} href={item.href} prefetch={false} className={styles.navLink}>
                  {item.label}
                </NextLink>
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.bottom}>
          <Text style={{ color: 'var(--hios-text-muted)', fontSize: '13px' }}>
            {copy('description')}
          </Text>
          <Space size="middle">
            {socialLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                style={{ color: 'var(--hios-text-muted)', fontSize: '18px' }}
                aria-label={link.label}
              >
                {link.icon}
              </Link>
            ))}
          </Space>
        </div>
      </div>
    </AntFooter>
  );
}
