export const SAMPLE_TEMPLATES = {
  terraform: `provider "aws" {
  region     = "us-east-1"
  access_key = "AKIAIOSFODNN7EXAMPLE"
  secret_key = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
}

resource "aws_s3_bucket" "financial_records" {
  bucket = "company-secret-financial-data"
  acl    = "public-read-write"

  tags = {
    Environment = "production"
    Department  = "Finance"
  }
}

resource "aws_security_group" "allow_all" {
  name        = "open-ssh-ingress"
  description = "Allow all inbound SSH traffic"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "production_db" {
  allocated_storage   = 20
  engine              = "mysql"
  instance_class      = "db.t3.micro"
  name                = "proddb"
  username            = "admin"
  password            = "SuperSecretPassword123!"
  storage_encrypted   = false
}`,

  kubernetes: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: gateway
        image: nginx:latest
        securityContext:
          privileged: true
          runAsUser: 0
          allowPrivilegeEscalation: true
        env:
        - name: JWT_SECRET
          value: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
        - name: RSA_KEY
          value: "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0Z3v\n-----END RSA PRIVATE KEY-----"
        resources: {}`,

  dockerfile: `FROM ubuntu:latest

ENV DB_PASSWORD="HardcodedPassword2026!"
ENV AWS_SECRET="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"

RUN apt-get update && apt-get install -y curl python3 git

WORKDIR /app
COPY . /app

USER root

EXPOSE 8080 22

CMD ["python3", "app.py"]`,

  cloudformation: `AWSTemplateFormatVersion: '2010-09-09'
Description: Production Infrastructure Stack

Resources:
  PublicS3Bucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: public-company-backups
      AccessControl: PublicReadWrite

  DatabaseInstance:
    Type: AWS::RDS::DBInstance
    Properties:
      DBInstanceClass: db.t3.micro
      AllocatedStorage: '20'
      Engine: MySQL
      MasterUsername: root
      MasterUserPassword: 'AdminPassword99!'
      StorageEncrypted: false

  OpenSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      GroupDescription: Allow all SSH
      SecurityGroupIngress:
        - IpProtocol: tcp
          FromPort: 22
          ToPort: 22
          CidrIp: 0.0.0.0/0`
};

export function calculateEntropy(str) {
  if (!str) return 0;
  const len = str.length;
  const frequencies = {};
  for (let i = 0; i < len; i++) {
    const char = str[i];
    frequencies[char] = (frequencies[char] || 0) + 1;
  }
  return Object.values(frequencies).reduce((sum, count) => {
    const p = count / len;
    return sum - p * Math.log2(p);
  }, 0);
}

export function scanIaCCode(codeText, fileType = 'terraform') {
  const lines = codeText.split('\n');
  const findings = [];
  const lineHighlights = {};

  const secretPatterns = [
    {
      id: 'SEC-AWS-001',
      title: 'AWS Access Key ID Leaked',
      regex: /AKIA[0-9A-Z]{16}/g,
      severity: 'CRITICAL',
      category: 'Secret Leakage',
      desc: 'Hardcoded AWS Access Key ID detected. Exposing IAM credentials in code allows unauthorized AWS account access.',
      fixReplace: 'access_key = var.aws_access_key'
    },
    {
      id: 'SEC-AWS-002',
      title: 'AWS Secret Access Key Leaked',
      regex: /wJalrXUtnFEMI\/K7MDENG\/bPxRfiCYEXAMPLEKEY|[0-9a-zA-Z/+]{40}/g,
      severity: 'CRITICAL',
      category: 'Secret Leakage',
      desc: 'Potential AWS Secret Access Key hardcoded in repository.',
      fixReplace: 'secret_key = var.aws_secret_key'
    },
    {
      id: 'SEC-RSA-001',
      title: 'Private RSA Key Exposed',
      regex: /-----BEGIN RSA PRIVATE KEY-----/g,
      severity: 'CRITICAL',
      category: 'Secret Leakage',
      desc: 'Unencrypted RSA private key hardcoded in configuration file.',
      fixReplace: '# Inject key via secrets manager'
    },
    {
      id: 'SEC-JWT-001',
      title: 'Hardcoded JWT Bearer Token',
      regex: /eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/g,
      severity: 'HIGH',
      category: 'Secret Leakage',
      desc: 'Hardcoded JWT authorization token detected.',
      fixReplace: 'process.env.JWT_SECRET'
    },
    {
      id: 'SEC-PWD-001',
      title: 'Hardcoded Plaintext Password',
      regex: /(password|DB_PASSWORD|MasterUserPassword)\s*[:=]\s*["']([^"']+)["']/i,
      severity: 'CRITICAL',
      category: 'Hardcoded Credentials',
      desc: 'Hardcoded password string found in configuration file.',
      fixReplace: 'password = var.db_password'
    }
  ];

  const opaRules = [
    {
      id: 'OPA-S3-001',
      title: 'S3 Bucket Public Access Enabled',
      pattern: /acl\s*=\s*"public-read-write"|AccessControl:\s*PublicReadWrite/i,
      severity: 'CRITICAL',
      category: 'OPA Policy Enforcement',
      desc: 'S3 Bucket configured with public read/write permission (CIS AWS Benchmark 1.20).',
      beforeCode: 'acl = "public-read-write"',
      afterCode: 'acl = "private"\n  block_public_acls = true',
      fixAction: (line) => line.replace(/public-read-write|PublicReadWrite/g, 'private')
    },
    {
      id: 'OPA-NET-001',
      title: 'Security Group Allows Unrestricted Ingress (0.0.0.0/0)',
      pattern: /cidr_blocks\s*=\s*\[\s*"0\.0\.0\.0\/0"\s*\]|CidrIp:\s*0\.0\.0\.0\/0/i,
      severity: 'HIGH',
      category: 'OPA Policy Enforcement',
      desc: 'Security group rule allows unrestricted access from anywhere on the internet to port 22/3389.',
      beforeCode: 'cidr_blocks = ["0.0.0.0/0"]',
      afterCode: 'cidr_blocks = ["10.0.0.0/16"]',
      fixAction: (line) => line.replace('0.0.0.0/0', '10.0.0.0/16')
    },
    {
      id: 'OPA-DB-001',
      title: 'RDS Storage Encryption Disabled',
      pattern: /storage_encrypted\s*=\s*false|StorageEncrypted:\s*false/i,
      severity: 'HIGH',
      category: 'OPA Policy Enforcement',
      desc: 'Database storage encryption at rest is disabled (NIST 800-53 SC-13).',
      beforeCode: 'storage_encrypted = false',
      afterCode: 'storage_encrypted = true\n  kms_key_id = aws_kms_key.db.arn',
      fixAction: (line) => line.replace('false', 'true')
    },
    {
      id: 'OPA-K8S-001',
      title: 'Kubernetes Container Running as Privileged / Root User',
      pattern: /runAsUser:\s*0|privileged:\s*true/i,
      severity: 'CRITICAL',
      category: 'Container Security',
      desc: 'Container runs with root privileges or privileged container access enabled.',
      beforeCode: 'runAsUser: 0\nprivileged: true',
      afterCode: 'runAsUser: 10001\nprivileged: false',
      fixAction: (line) => line.replace('runAsUser: 0', 'runAsUser: 10001').replace('privileged: true', 'privileged: false')
    },
    {
      id: 'OPA-DOC-001',
      title: 'Dockerfile Uses Mutable Image Tag ":latest"',
      pattern: /FROM\s+[a-zA-Z0-9_-]+:latest/i,
      severity: 'MEDIUM',
      category: 'Supply Chain Security',
      desc: 'Using ":latest" image tag leads to non-deterministic builds and security vulnerabilities.',
      beforeCode: 'FROM ubuntu:latest',
      afterCode: 'FROM ubuntu:22.04@sha256:67210702b3225c... (Immutable Digest)',
      fixAction: (line) => line.replace(':latest', ':22.04')
    },
    {
      id: 'OPA-DOC-002',
      title: 'Dockerfile Specifies Root User Execution',
      pattern: /USER\s+root/i,
      severity: 'MEDIUM',
      category: 'Container Security',
      desc: 'Explicit root user switch inside container image.',
      beforeCode: 'USER root',
      afterCode: 'USER appuser',
      fixAction: (line) => line.replace('root', 'appuser')
    }
  ];

  lines.forEach((lineText, index) => {
    const lineNum = index + 1;

    secretPatterns.forEach((sp) => {
      const match = lineText.match(sp.regex);
      if (match) {
        const entropyScore = calculateEntropy(match[0]);
        findings.push({
          id: `${sp.id}-${lineNum}`,
          ruleId: sp.id,
          line: lineNum,
          title: sp.title,
          severity: sp.severity,
          category: sp.category,
          description: sp.desc,
          matchedSnippet: match[0],
          entropy: entropyScore.toFixed(2),
          beforeCode: lineText.trim(),
          afterCode: sp.fixReplace,
          fixAction: sp.fixReplace
        });
        lineHighlights[lineNum] = sp.severity.toLowerCase();
      }
    });

    opaRules.forEach((rule) => {
      if (rule.pattern.test(lineText)) {
        findings.push({
          id: `${rule.id}-${lineNum}`,
          ruleId: rule.id,
          line: lineNum,
          title: rule.title,
          severity: rule.severity,
          category: rule.category,
          description: rule.desc,
          matchedSnippet: lineText.trim(),
          beforeCode: rule.beforeCode,
          afterCode: rule.afterCode,
          fixAction: rule.fixAction
        });
        if (!lineHighlights[lineNum] || lineHighlights[lineNum] !== 'critical') {
          lineHighlights[lineNum] = rule.severity.toLowerCase();
        }
      }
    });
  });

  const criticalCount = findings.filter(f => f.severity === 'CRITICAL').length;
  const highCount = findings.filter(f => f.severity === 'HIGH').length;
  const mediumCount = findings.filter(f => f.severity === 'MEDIUM').length;
  const lowCount = findings.filter(f => f.severity === 'LOW').length;

  const totalWeightedDeduction = (criticalCount * 25) + (highCount * 15) + (mediumCount * 8) + (lowCount * 3);
  const rawScore = Math.max(0, 100 - totalWeightedDeduction);
  
  let grade = 'A+';
  if (rawScore < 50) grade = 'F';
  else if (rawScore < 65) grade = 'D';
  else if (rawScore < 75) grade = 'C';
  else if (rawScore < 88) grade = 'B';
  else if (rawScore < 95) grade = 'A';

  const compliance = {
    cisBenchmark: Math.max(20, Math.min(100, rawScore - 5)),
    nist80053: Math.max(15, Math.min(100, rawScore - 8)),
    owaspIaC: Math.max(25, Math.min(100, rawScore + 2)),
    soc2: Math.max(30, Math.min(100, rawScore - 2)),
    iso27001: Math.max(20, Math.min(100, rawScore - 4))
  };

  return {
    findings,
    lineHighlights,
    metrics: {
      totalVulnerabilities: findings.length,
      critical: criticalCount,
      high: highCount,
      medium: mediumCount,
      low: lowCount,
      score: rawScore,
      grade,
      compliance
    }
  };
}
